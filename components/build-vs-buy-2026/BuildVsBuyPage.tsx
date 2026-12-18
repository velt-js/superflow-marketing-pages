// /build-vs-buy: should a team build its own website QA agents, or run
// Superflow's. Copy and numbers live in ./content.ts, shared with
// /build-vs-buy.md.
//
// The page follows the shape the better build vs buy pages share: admit that
// version one is easy, list every part a team must own, show the cost sum
// with open inputs, and say when building is the right call.
//
// Server component. The three parts that need state are client islands:
// HeroStack (the two views of the parts list), RunCard (the run picture) and
// CostCalculator.

import Link from "next/link";
import {
  MonoLabel,
  Reveal,
  RevealGroup,
  V2Section,
  V2Text,
} from "@/components/new-home-stack-4-dec-v2/primitives";
import FaqAccordion from "@/components/new-home-stack-4-dec-v2/sections/faq/FaqAccordion";
import faq from "@/components/new-home-stack-4-dec-v2/sections/faq/Faq.module.css";
import {
  BOTH_CARD,
  BUILD_CASES,
  BUILD_CASES_SECTION,
  BUILD_VS_BUY_FAQ,
  COST_ANCHOR,
  COST_SECTION,
  DATA_POINTS,
  DATA_SECTION,
  FAQ_CONTACT_CTA,
  FAQ_CONTACT_PROMPT,
  FAQ_HEADING,
  FINAL_ASK,
  HERO_COPY,
  METRICS,
  PARTS,
  PARTS_SECTION,
  PART_GROUPS,
  SPEED_SECTION,
} from "./content";
import CostCalculator from "./CostCalculator";
import CtaLink from "./CtaLink";
import HeroStack from "./HeroStack";
import RunCard from "./RunCard";
import s from "./BuildVsBuy.module.css";

const IDS = {
  hero: "bvb-hero-heading",
  parts: "bvb-parts-heading",
  speed: "bvb-speed-heading",
  data: "bvb-data-heading",
  cost: "bvb-cost-heading",
  cases: "bvb-cases-heading",
  faq: "bvb-faq-heading",
  ask: "bvb-ask-heading",
} as const;

/** The small blue check drawn before each Superflow line. */
function CheckMark() {
  return (
    <svg className={s.check} viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="8" fill="currentColor" opacity="0.12" />
      <path d="M4.6 8.3l2.2 2.2 4.6-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Eyebrow, heading and one line under it: the head of every section below the hero. */
function SectionHead({
  id,
  eyebrow,
  heading,
  sub,
  center = false,
}: {
  id: string;
  eyebrow: string;
  heading: string;
  sub?: string;
  center?: boolean;
}) {
  try {
    return (
      <Reveal className={center ? `${s.head} ${s.headCenter}` : s.head}>
        <MonoLabel tone="blue">{eyebrow}</MonoLabel>
        <h2 id={id} className={s.h2}>
          {heading}
        </h2>
        {sub ? (
          <V2Text variant="intro" className={s.headSub}>
            {sub}
          </V2Text>
        ) : null}
      </Reveal>
    );
  } catch {
    return null;
  }
}

export default function BuildVsBuyPage() {
  try {
    return (
      <>
        {/* 1. Hero: the claim, the CTAs, and the parts list in two views. */}
        <V2Section
          labelledBy={IDS.hero}
          space="none"
          texture="grid"
          className={s.hero}
          innerClassName={s.heroInner}
        >
          <div className={s.heroCopy}>
            <MonoLabel tone="blue">{HERO_COPY.eyebrow}</MonoLabel>
            <h1 id={IDS.hero} className={s.h1}>
              {HERO_COPY.headline}
            </h1>
            <p className={s.heroSub}>{HERO_COPY.subhead}</p>
            <div className={s.heroActions}>
              <CtaLink href={HERO_COPY.primaryCta.href} kind="signup" placement="hero" blockOnMobile>
                {HERO_COPY.primaryCta.label}
              </CtaLink>
              <CtaLink href={HERO_COPY.secondaryCta.href} kind="demo" placement="hero" variant="outline" blockOnMobile>
                {HERO_COPY.secondaryCta.label}
              </CtaLink>
            </div>
            <a href={HERO_COPY.tertiaryCta.href} className={s.textLink}>
              {HERO_COPY.tertiaryCta.label}
              <span aria-hidden="true"> ↓</span>
            </a>
          </div>
          <HeroStack />
        </V2Section>

        {/* 2. Four figures. */}
        <V2Section space="none" className={s.metricsBand}>
          <dl className={s.metrics}>
            {METRICS.map((metric) => (
              <div key={metric.id} className={s.metric}>
                <dt className={s.metricLabel}>{metric.label}</dt>
                <dd className={s.metricValue}>{metric.value}</dd>
              </div>
            ))}
          </dl>
        </V2Section>

        {/* 3. Every part of a production run, build beside Superflow. */}
        <V2Section id="parts" labelledBy={IDS.parts} space="none" width="narrow" className={s.band}>
          <SectionHead
            id={IDS.parts}
            eyebrow={PARTS_SECTION.eyebrow}
            heading={PARTS_SECTION.heading}
            sub={PARTS_SECTION.sub}
          />

          <div className={s.parts}>
            <div className={s.partsColumns} aria-hidden="true">
              <span>{PARTS_SECTION.columns.part}</span>
              <span>{PARTS_SECTION.columns.build}</span>
              <span>{PARTS_SECTION.columns.superflow}</span>
            </div>

            {PART_GROUPS.map((group) => (
              <section key={group.id} className={s.partGroup} aria-labelledby={`bvb-group-${group.id}`} data-part-group={group.id}>
                <div className={s.partGroupHead}>
                  <h3 id={`bvb-group-${group.id}`} className={s.partGroupLabel}>
                    {group.label}
                  </h3>
                  <p className={s.partGroupLead}>{group.lead}</p>
                </div>
                <RevealGroup as="ul" variant="fade" stagger={50} maxDelay={250} className={s.partRows}>
                  {PARTS.filter((part) => part.group === group.id).map((part) => (
                    <li key={part.id} className={s.partRow} data-part={part.id}>
                      <h4 className={s.partName}>{part.name}</h4>
                      <p className={s.partBuild}>
                        <span className={s.cellLabel}>{PARTS_SECTION.columns.build}</span>
                        {part.build}
                      </p>
                      <p className={s.partSuperflow}>
                        <span className={s.cellLabel}>{PARTS_SECTION.columns.superflow}</span>
                        <span className={s.partSuperflowText}>
                          <CheckMark />
                          <span>{part.superflow}</span>
                        </span>
                      </p>
                    </li>
                  ))}
                </RevealGroup>
              </section>
            ))}
          </div>
        </V2Section>

        {/* 4. Speed: the run picture and why it is quick. */}
        <V2Section id="speed" labelledBy={IDS.speed} space="none" tone="warm" width="narrow" className={s.band}>
          <div className={s.split}>
            <div>
              <SectionHead
                id={IDS.speed}
                eyebrow={SPEED_SECTION.eyebrow}
                heading={SPEED_SECTION.heading}
                sub={SPEED_SECTION.sub}
              />
              <RevealGroup as="ul" variant="fade" stagger={70} className={s.points}>
                {SPEED_SECTION.points.map((point) => (
                  <li key={point.title} className={s.point}>
                    <h3 className={s.pointTitle}>{point.title}</h3>
                    <p className={s.pointBody}>{point.body}</p>
                  </li>
                ))}
              </RevealGroup>
            </div>
            <Reveal className={s.splitVisual}>
              <RunCard />
              <p className={s.sum}>{SPEED_SECTION.sum}</p>
            </Reveal>
          </div>
        </V2Section>

        {/* 5. Data: what running on many sites teaches. */}
        <V2Section id="accuracy" labelledBy={IDS.data} space="none" width="narrow" className={s.band}>
          <SectionHead
            id={IDS.data}
            eyebrow={DATA_SECTION.eyebrow}
            heading={DATA_SECTION.heading}
            sub={DATA_SECTION.sub}
          />
          <RevealGroup as="ul" variant="rise" stagger={70} className={s.cards}>
            {DATA_POINTS.map((point, index) => (
              <li key={point.id} className={s.card}>
                <span className={s.cardIndex} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className={s.cardTitle}>{point.title}</h3>
                <p className={s.cardBody}>{point.body}</p>
              </li>
            ))}
          </RevealGroup>
        </V2Section>

        {/* 6. Cost: the calculator, with its working. */}
        <V2Section id={COST_ANCHOR} labelledBy={IDS.cost} space="none" tone="warm" width="narrow" className={s.band}>
          <SectionHead
            id={IDS.cost}
            eyebrow={COST_SECTION.eyebrow}
            heading={COST_SECTION.heading}
            sub={COST_SECTION.sub}
          />
          <Reveal>
            <CostCalculator />
          </Reveal>
        </V2Section>

        {/* 7. When to build instead. */}
        <V2Section id="when-to-build" labelledBy={IDS.cases} space="none" width="narrow" className={s.band}>
          <SectionHead
            id={IDS.cases}
            eyebrow={BUILD_CASES_SECTION.eyebrow}
            heading={BUILD_CASES_SECTION.heading}
            sub={BUILD_CASES_SECTION.sub}
          />
          <RevealGroup as="ul" variant="rise" stagger={70} className={s.cases}>
            {BUILD_CASES.map((item) => (
              <li key={item.id} className={s.case}>
                <h3 className={s.cardTitle}>{item.title}</h3>
                <p className={s.cardBody}>{item.body}</p>
              </li>
            ))}
          </RevealGroup>
          <Reveal className={s.both}>
            <div className={s.bothCopy}>
              <h3 className={s.bothTitle}>{BOTH_CARD.title}</h3>
              <p className={s.bothBody}>{BOTH_CARD.body}</p>
            </div>
            <CtaLink href={BOTH_CARD.cta.href} kind="mcp" placement="when-to-build" variant="outline" size="sm">
              {BOTH_CARD.cta.label}
            </CtaLink>
          </Reveal>
        </V2Section>

        {/* 8. Questions. */}
        <V2Section id="faq" labelledBy={IDS.faq} space="none" width="narrow" className={`${s.band} ${s.bandFollow}`}>
          <div className={faq.layout}>
            <div className={faq.intro}>
              <Reveal>
                <h2 id={IDS.faq} className={s.h2}>
                  {FAQ_HEADING}
                </h2>
              </Reveal>
              <Reveal delay={150} className={faq.contact}>
                <V2Text variant="secondary">{FAQ_CONTACT_PROMPT}</V2Text>
                <Link href={FAQ_CONTACT_CTA.href} className={s.textLink}>
                  {FAQ_CONTACT_CTA.label}
                  <span aria-hidden="true"> →</span>
                </Link>
              </Reveal>
            </div>
            <FaqAccordion items={BUILD_VS_BUY_FAQ} />
          </div>
        </V2Section>

        {/* 9. The ask. */}
        <V2Section labelledBy={IDS.ask} space="none" width="narrow" className={s.askBand}>
          <Reveal className={s.ask}>
            <h2 id={IDS.ask} className={s.h2}>
              {FINAL_ASK.heading}
            </h2>
            <V2Text variant="intro" align="center" className={s.askSub}>
              {FINAL_ASK.sub}
            </V2Text>
            <div className={s.askActions}>
              <CtaLink href={FINAL_ASK.primaryCta.href} kind="signup" placement="final-ask" blockOnMobile>
                {FINAL_ASK.primaryCta.label}
              </CtaLink>
              <CtaLink href={FINAL_ASK.secondaryCta.href} kind="demo" placement="final-ask" variant="outline" blockOnMobile>
                {FINAL_ASK.secondaryCta.label}
              </CtaLink>
            </div>
            <MonoLabel tone="faint">{FINAL_ASK.smallPrint}</MonoLabel>
          </Reveal>
        </V2Section>
      </>
    );
  } catch {
    return null;
  }
}
