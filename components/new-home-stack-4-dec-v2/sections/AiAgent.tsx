import { AI_EYEBROW, AI_HEADER_SUB, AI_HEADING } from "@/components/new-home-stack-4-dec/content";
import { MonoLabel, RuledHeading, SelectionBox, V2Container, V2Text } from "../primitives";
import AgentLogos from "./ai-agent/AgentLogos";
import AiChat from "./ai-agent/AiChat";
import s from "./ai-agent/AiAgent.module.css";

/**
 * 6 / Your AI agent. Keeps the light canvas consistent (no sudden whole-page
 * dark flash) with the original soft-gray panel and chat card layout.
 */
export default function AiAgent() {
  try {
    return (
      <section id="your-ai-agent" aria-labelledby="v2-ai-heading" className={s.section}>
        <V2Container width="wide">
          <div className={s.panel} data-v2-drag-bounds="">
            <div className={s.copy}>
              <MonoLabel tone="blue" className={s.eyebrow}>
                {AI_EYEBROW}
              </MonoLabel>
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
      </section>
    );
  } catch {
    return null;
  }
}
