import styles from "@/components/home-new-2026/Sections.module.css";
import own from "./AiAgent.module.css";
import AiAgentChat from "./AiAgentChat";
import { AI_EYEBROW, AI_HEADING, AI_SUB } from "./content";

/*
 * 6 / Your AI agent. Copy on the right, and on the left (below it on narrow
 * screens) a chat with the agency's AI agent: it reads the open finding over
 * MCP and drafts the fix, a person presses Approve, and Superflow checks the
 * page again. The steps play in that order when the reader reaches them.
 */
export default function AiAgentSection() {
  return (
    <section className={styles.section} id="your-ai-agent">
      <div className={`${styles.inner} ${own.split}`}>
        <div>
          <p className={`${styles.eyebrow} ${own.eyebrow}`}>{AI_EYEBROW}</p>
          <h2 className={styles.h2}>{AI_HEADING}</h2>
          <p className={styles.sub}>{AI_SUB}</p>
        </div>
        <div className={own.picture}>
          <AiAgentChat />
        </div>
      </div>
    </section>
  );
}
