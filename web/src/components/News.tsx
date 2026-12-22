const base = "https://fnfuae.com/news-events";
const news = [
  { date: "2026-03-18", title: "Invitation to the Annual General Meeting on April 20, 2026", href: `${base}/invitation-to-attend-the-annual-general-meeting-on-monday-april-20-2026-%d8%af%d8%b9%d9%88%d8%a9-%d9%84%d8%ad%d8%b6%d9%88%d8%b1-%d8%a7%d9%84%d8%ac%d9%85%d8%b9%d9%8a%d8%a9-%d8%a7%d9%84%d8%b9%d9%85/` },
  { date: "2025-08-15", title: "Directors’ report and interim financials to June 30, 2025", href: `${base}/directors-report-review-report-and-condensed-consolidated-interim-financial-information-for-the-sixmonth-period-ended-30-june-2025-unaudited/` },
  { date: "2024-02-17", title: "New brands and products at Gulfood 2024", href: `${base}/the-future-of-consuming-foods-is-here-at-gulfood-2024-im-thrilled-to-unveil-groundbreaking-new-brands-and-products-that-redefine-convenience-taste-and-nutrition-if-youre-an-fmcg-distr/` },
  { date: "2023-08-11", title: "Foodco partners with MGolden Group in Kuwait", href: `${base}/foodco-partners-with-mgolden-group-in-kuwait-for-expansion-and-excellence-in-fmcg-distribution-2/` },
];
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function News() {
  return (
    <section className="news" id="news">
      <h2>News</h2>
      <ul>
        {news.map((n) => (
          <li key={n.date}>
            <a href={n.href}><time dateTime={n.date}>{day.format(new Date(n.date))}</time><h3>{n.title}</h3></a>
          </li>
        ))}
      </ul>
      <a className="btn btn-solid" href={`${base}/`}>View all news</a>
    </section>
  );
}
