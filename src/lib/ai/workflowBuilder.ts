import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

// Structured shape stored in Workflow.definition. Keep in sync with the
// response-format instructions below and with src/lib/workflow-engine.ts,
// which interprets it.
export const workflowDefinitionSchema = z.object({
  name: z.string(),
  description: z.string(),
  trigger: z.object({
    type: z.enum(["task_overdue", "task_created", "schedule"]),
    config: z.record(z.string(), z.unknown()).default({}),
  }),
  steps: z
    .array(
      z.object({
        type: z.enum(["slack_message", "reassign_task", "create_task", "notify_channel"]),
        config: z.record(z.string(), z.unknown()).default({}),
      })
    )
    .min(1),
});

export type WorkflowDefinition = z.infer<typeof workflowDefinitionSchema>;

interface WorkflowContext {
  workspaceName: string;
  connectedProviders: string[];
  taskSample: { title: string; status: string; assignee: string | null; dueAt: string | null; provider: string }[];
  userPrompt?: string;
}

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Get a free key at https://aistudio.google.com/apikey and add it to your environment."
    );
  }
  return new GoogleGenAI({ apiKey });
}

// Gemini's structured-output schema mode doesn't handle the free-form
// "config" objects well (they vary per trigger/step type), so instead of
// fighting that we ask for plain JSON via responseMimeType and validate the
// result with the same Zod schema used everywhere else.
const RESPONSE_FORMAT_INSTRUCTIONS = `Respond with ONLY a single JSON object (no markdown fences, no commentary) matching exactly this shape:
{
  "name": string,
  "description": string,
  "trigger": { "type": "task_overdue" | "task_created" | "schedule", "config": object },
  "steps": [ { "type": "slack_message" | "reassign_task" | "create_task" | "notify_channel", "config": object } ]
}
"steps" must have at least one item. "config" objects hold trigger/step-specific settings, e.g. { "hoursOverdue": 24 } for a task_overdue trigger, or { "channel": "#general", "messageTemplate": "..." } for a slack_message step.`;

export async function generateWorkflow(context: WorkflowContext): Promise<WorkflowDefinition> {
  const client = getClient();

  const systemPrompt = `You are the AI workflow builder inside Alliance, a workflow automation product for remote teams.
Given a workspace's connected tools and a sample of its current tasks, propose ONE concrete, useful automation.
Prefer workflows that chase overdue work, keep assignments balanced, or reduce manual status chasing.
Only reference providers that are actually connected.
${RESPONSE_FORMAT_INSTRUCTIONS}`;

  const userPrompt = `Workspace: ${context.workspaceName}
Connected tools: ${context.connectedProviders.join(", ") || "none yet"}
Sample of current tasks (JSON): ${JSON.stringify(context.taskSample).slice(0, 4000)}
${context.userPrompt ? `\nThe team specifically asked for: ${context.userPrompt}` : ""}`;

  const response = await client.models.generateContent({
    model: "gemini-3.5-flash",
    contents: userPrompt,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini did not return a workflow proposal.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(text);
  } catch {
    throw new Error("Gemini returned invalid JSON for the workflow proposal.");
  }

  return workflowDefinitionSchema.parse(parsedJson);
}