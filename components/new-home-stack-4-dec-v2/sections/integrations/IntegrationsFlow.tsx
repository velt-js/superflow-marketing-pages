"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  DEFAULT_TOOL_ID,
  HUB_BRAND_MARK_SRC,
  HUB_COPY,
  INTEGRATIONS_CTA,
  TOOL_GROUPS,
  type Tool,
} from "./integrations.content";
import { ToolIcon } from "./ToolIcon";
import s from "./Integrations.module.css";

const ALL_TOOLS: readonly Tool[] = TOOL_GROUPS.flatMap((group) => group.tools);
const INSTALLATION_GROUP = TOOL_GROUPS[0];
const DELIVERY_GROUP = TOOL_GROUPS[1];
const DEVELOPER_GROUP = TOOL_GROUPS[2];

/**
 * Interactive Hub-and-Spoke flow diagram showing how sites feed into Superflow
 * and how Superflow routes alerts, two-way task sync, and MCP/API workflows.
 */
export function IntegrationsFlow() {
  const [activeId, setActiveId] = useState<string>(DEFAULT_TOOL_ID);

  try {
    const activeTool = ALL_TOOLS.find((tool) => tool.id === activeId) ?? ALL_TOOLS[0];
    const isLeft = activeTool.side === "left";
    const isRight = activeTool.side === "right";
    const isTwoWay = isRight && activeTool.direction === "both";
    const hasSpecificLink = activeTool.href !== INTEGRATIONS_CTA.href && Boolean(activeTool.linkLabel);
    const isDocsHref = activeTool.href.startsWith("/docs");

    const renderToolButton = (tool: Tool, spanFull = false) => {
      const active = tool.id === activeTool.id;
      return (
        <button
          key={tool.id}
          type="button"
          className={spanFull ? `${s.toolBtn} ${s.spanFull}` : s.toolBtn}
          aria-pressed={active}
          onClick={() => setActiveId(tool.id)}
          onFocus={() => setActiveId(tool.id)}
        >
          <ToolIcon icon={tool.icon} size={18} className={s.toolIcon} />
          <span className={s.toolName}>{tool.name}</span>
        </button>
      );
    };

    return (
      <div className={s.flow} data-active-side={activeTool.side}>
        {/* Left Spoke: Installation */}
        <div className={s.spokeCard} data-active={isLeft ? "true" : undefined}>
          <div className={s.spokeHead}>
            <h3 className={s.spokeTitle}>{INSTALLATION_GROUP.label}</h3>
            <span className={s.spokeCount}>{INSTALLATION_GROUP.countLabel}</span>
          </div>
          <div className={s.leftList} role="group" aria-label={INSTALLATION_GROUP.label}>
            {INSTALLATION_GROUP.tools.map((tool, index) =>
              renderToolButton(tool, index === INSTALLATION_GROUP.tools.length - 1),
            )}
          </div>
        </div>

        {/* Left Desktop Connector (Sites -> Superflow) */}
        <div className={s.connector} data-active={isLeft ? "true" : undefined} aria-hidden="true">
          <svg width="68" height="120" viewBox="0 0 68 120" fill="none" className={s.connSvg}>
            <path d="M 0 22 C 28 22, 32 60, 60 60" className={s.connLine} />
            <path d="M 0 60 L 60 60" className={s.connLine} />
            <path d="M 0 98 C 28 98, 32 60, 60 60" className={s.connLine} />
            <polygon points="56,54 66,60 56,66" className={s.connArrow} />
          </svg>
          <span className={s.connTag}>{isLeft ? "SCAN" : "IN"}</span>
        </div>

        {/* Center Hub: Superflow */}
        <div className={s.hubCard} data-active-side={activeTool.side}>
          <div className={s.hubHead}>
            <Image
              src={HUB_BRAND_MARK_SRC}
              alt=""
              width={24}
              height={24}
              sizes="48px"
              className={s.hubMark}
            />
            <div className={s.hubTitleGroup}>
              <p className={s.hubTitle}>{HUB_COPY.title}</p>
              <p className={s.hubSub}>{HUB_COPY.subtitle}</p>
            </div>
          </div>

          <ul className={s.hubCaps}>
            {HUB_COPY.capabilities.map((item) => (
              <li key={item} className={s.hubCap}>
                {item}
              </li>
            ))}
          </ul>

          <div className={s.readout} aria-live="polite">
            <span className={s.readoutBadge}>{activeTool.directionBadge}</span>
            <p className={s.readoutText}>
              <strong className={s.readoutTool}>{activeTool.name}:</strong> {activeTool.detail}
            </p>
            <div className={s.readoutFoot}>
              {hasSpecificLink ? (
                isDocsHref ? (
                  <a href={activeTool.href} className={s.readoutLink}>
                    {activeTool.linkLabel} -&gt;
                  </a>
                ) : (
                  <Link href={activeTool.href} className={s.readoutLink}>
                    {activeTool.linkLabel} -&gt;
                  </Link>
                )
              ) : null}
            </div>
          </div>
        </div>

        {/* Right Desktop Connector (Superflow -> / <-> Alerts, Tasks & MCP) */}
        <div
          className={s.connector}
          data-active={isRight ? "true" : undefined}
          data-two-way={isTwoWay ? "true" : undefined}
          aria-hidden="true"
        >
          <svg width="68" height="120" viewBox="0 0 68 120" fill="none" className={s.connSvg}>
            <path d="M 8 60 C 36 60, 40 24, 68 24" className={s.connLine} />
            <path d="M 8 60 L 68 60" className={s.connLine} />
            <path d="M 8 60 C 36 60, 40 96, 68 96" className={s.connLine} />
            <polygon points="58,54 68,60 58,66" className={s.connArrow} />
            <polygon points="10,54 0,60 10,66" className={s.connArrowBack} />
          </svg>
          <span className={s.connTag}>{isTwoWay ? "2-WAY" : "OUT"}</span>
        </div>

        {/* Right Spoke: Delivery & Tasks + AI & Developer */}
        <div className={s.spokeCard} data-active={isRight ? "true" : undefined}>
          <div className={s.spokeHead}>
            <h3 className={s.spokeTitle}>{DELIVERY_GROUP.label}</h3>
            <span className={s.spokeCount}>{DELIVERY_GROUP.countLabel}</span>
          </div>
          <div className={s.rightGrid} role="group" aria-label={DELIVERY_GROUP.label}>
            {DELIVERY_GROUP.tools.map((tool, index) =>
              renderToolButton(tool, index === DELIVERY_GROUP.tools.length - 1),
            )}
          </div>

          <div className={`${s.spokeHead} ${s.spokeSubHead}`}>
            <h3 className={s.spokeTitle}>{DEVELOPER_GROUP.label}</h3>
            <span className={s.spokeCountAccent}>{DEVELOPER_GROUP.countLabel}</span>
          </div>
          <div className={s.rightGrid} role="group" aria-label={DEVELOPER_GROUP.label}>
            {DEVELOPER_GROUP.tools.map((tool) => renderToolButton(tool))}
          </div>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
