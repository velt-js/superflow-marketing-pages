import { AI_EYEBROW, AI_HEADER_SUB, AI_HEADING } from "@/components/new-home-stack-4-dec/content";
import { DarkPage, MonoLabel, RuledHeading, SelectionBox, V2Container, V2Text } from "../primitives";
import AgentLogos from "./ai-agent/AgentLogos";
import AiChat from "./ai-agent/AiChat";
import s from "./ai-agent/AiAgent.module.css";

/**
 * 6 / Your AI agent. The page's one dark section: while it crosses the middle
 * of the screen the whole page fades to near-black (DarkPage). Inside, one
 * big panel, as in the reference's "from zero to one" block: the heading in a
 * selection box a mouse can drag around the panel, the line under it, a row
 * of the AI tools that read Superflow over MCP, and the chat with the agency's AI agent, which plays once when it comes into view.
 */
export default function AiAgent() {
  try {
    return (
      <DarkPage id="your-ai-agent" labelledBy="v2-ai-heading" className={s.section}>
        <V2Container width="narrow">
          <div className={s.panel} data-v2-drag-bounds="" data-v2-dark-target="">
            <div className={s.copy}>
              <MonoLabel className={s.eyebrow}>{AI_EYEBROW}</MonoLabel>
              <SelectionBox draggable pad="sm" className={s.box}>
                <RuledHeading id="v2-ai-heading" size="h2" className={s.heading}>
                  {AI_HEADING}
                </RuledHeading>
              </SelectionBox>
              <V2Text variant="lead" className={s.lead}>
                {AI_HEADER_SUB}
              </V2Text>
              <AgentLogos />
            </div>
            <div className={s.stage}>
              <AiChat />
            </div>
          </div>
        </V2Container>
      </DarkPage>
    );
  } catch {
    return null;
  }
}
