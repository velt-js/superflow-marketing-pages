import styles from "@/components/home-new-2026/Sections.module.css";
import own from "./AiAgent.module.css";
import AiAgentChat from "./AiAgentChat";
import { AI_EYEBROW, AI_HEADER_SUB, AI_HEADING } from "./content";
import { StackCard, StackGrid, StackHeader } from "./StackLayout";

/*
 * 6 / Your AI agent. A centered header, then one wide card with a chat with
 * the agency's AI agent centered in it: it reads the open finding over MCP
 * and drafts the fix, a person presses Approve, and Superflow checks the page
 * again. The steps play in that order when the reader reaches them.
 */
export default function AiAgentSection() {
  return (
    <section className={styles.section} id="your-ai-agent" aria-labelledby="your-ai-agent-heading">
      <div className={styles.inner}>
        <StackHeader id="your-ai-agent-heading" eyebrow={AI_EYEBROW} heading={AI_HEADING} sub={AI_HEADER_SUB} />
        <StackGrid>
          <StackCard wide>
            <div className={own.stage}>
              <AiAgentChat />
            </div>
          </StackCard>
        </StackGrid>
      </div>
    </section>
  );
}
