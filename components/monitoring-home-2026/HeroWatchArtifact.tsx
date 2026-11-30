import styles from "./HeroWatchArtifact.module.css";
import { HERO_FEED, HERO_FEED_SITES_UP, type FeedTone } from "./content";

/**
 * Hero visual for /monitoring-home-page: one agency's week across its client
 * sites. The strip on top says every site is up. The feed below lists what
 * Superflow caught anyway, one row per issue, each tagged with the kind of
 * issue and where it went. The card on the right shows one of them side by
 * side: the page before and after the deploy that broke it.
 *
 * The point of the picture is the gap between the two: up is not the same as
 * right. CSS only, so it renders on the server. Authored at a fixed 1120x480
 * stage that steps down with container queries, like the /monitoring hero.
 */

const TONE_CLASS: Readonly<Record<FeedTone, string>> = {
  compliance: styles.tone_compliance,
  legal: styles.tone_legal,
  content: styles.tone_content,
  ux: styles.tone_ux,
  accessibility: styles.tone_accessibility,
};

function CheckGlyph({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export default function HeroWatchArtifact() {
  return (
    <div className={styles.root}>
      <div
        className={styles.frame}
        role="img"
        aria-label={`Monitoring view for one agency. All ${HERO_FEED_SITES_UP} client sites are up, yet ${HERO_FEED.length} issues were caught this week: compliance, legal, content, UX and accessibility. One shows the page before and after the deploy that removed its cookie banner.`}
      >
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.strip}>
            <span className={styles.stripAgency}>
              <span className={styles.agencyMark}>N</span>
              <b>Northwind Studio</b>
            </span>
            <span className={styles.stripStat}>
              <span className={styles.upDot} />
              {HERO_FEED_SITES_UP} of {HERO_FEED_SITES_UP} sites up
            </span>
            <span className={styles.stripStat}>Uptime checked 2 min ago</span>
            <span className={`${styles.stripStat} ${styles.stripCaught}`}>
              <b>{HERO_FEED.length}</b> issues caught this week
            </span>
          </div>

          <div className={styles.feed}>
            <div className={styles.feedHead}>
              <span>Caught this week</span>
              <span className={styles.liveTag}>
                <span className={styles.liveDot} />
                Watching
              </span>
            </div>
            <ul className={styles.rows}>
              {HERO_FEED.map((item, index) => (
                <li key={item.issue} className={styles.row} style={{ animationDelay: `${0.25 + index * 0.18}s` }}>
                  <span className={`${styles.tag} ${TONE_CLASS[item.tone]}`}>{item.kind}</span>
                  <span className={styles.rowText}>
                    <b>{item.issue}</b>
                    <span>
                      {item.site} · {item.when}
                    </span>
                  </span>
                  <span className={`${styles.status} ${item.fixed ? styles.statusFixed : ""}`}>
                    {item.fixed ? <CheckGlyph /> : null}
                    {item.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.diff}>
            <div className={styles.diffHead}>
              <b>harborlaw.com</b>
              <span>Changed in Tuesday&apos;s deploy</span>
            </div>
            <div className={styles.diffPanes}>
              <div className={styles.pane}>
                <span className={styles.paneLabel}>Before</span>
                <span className={styles.page}>
                  <span className={styles.skelTitle} />
                  <span className={styles.skelLine} />
                  <span className={styles.skelLineShort} />
                  <span className={styles.skelBlock} />
                  <span className={styles.banner}>
                    <span className={styles.bannerText} />
                    <span className={styles.bannerButton}>Accept</span>
                  </span>
                </span>
              </div>
              <div className={styles.pane}>
                <span className={styles.paneLabel}>After</span>
                <span className={styles.page}>
                  <span className={styles.skelTitle} />
                  <span className={styles.skelLine} />
                  <span className={styles.skelLineShort} />
                  <span className={styles.skelBlock} />
                  <span className={styles.missing}>Cookie banner gone</span>
                </span>
              </div>
            </div>
            <div className={styles.diffFoot}>
              <span className={`${styles.tag} ${styles.tone_compliance}`}>Compliance</span>
              <span>Sent to #harbor-law in Slack</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
