import Link from "next/link";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { NAME } from "@/site";
import SiteNavbar from "@/components/SiteNavbar";
export const revalidate = 60;

const proof = [
  ["First Class", "and holding it"],
  ["Scholarship", "earned, not given"],
  ["President", "Computer & Information Sciences Student Association"],
  ["Millions", "processed by software I built"],
];

export default async function Home() {
  const siteSettings = await db.select().from(settings);
  const setting = (key: string) => siteSettings.find((item) => item.key === key)?.value;
  const personalMessage = "Dear 100lvl reader,\n\nDo you know why I entered Cu? \n\nIt was simple. I wanted to go through the school and become the next Mark Zuckerberg. I wanted to do something great in my life. \n\nAnd even if you aren't like that, there is usually something in our hearts. \n\nA little spark... \n\nThat wants it to be that we don't waste time and do something with our time in this school. \n\nA 5.0? Career Success? Some people just really want to be good at photography.\n\nThat's nice. \n\nWhy not read on how I achieved all I achieved? The principles I followed to get here. \n\nTrust me, when you read it, something will ignite in you. \n\nGive it a try...";
  const profileImage = setting("PROFILE_IMAGE") || "/profile.webp";

  return (
    <main>
      <section className="hero">
        <SiteNavbar />
        <div className="hero-grid wrap">
          <div className="hero-copy">
            <h1>Don't Waste<br /><span>Time</span></h1>
            <p className="hero-lede">
              Curious how we achieved so much at CU? Read the blog especially chapter 4; the academic series, and see how students build big things while succeeding academically.
            </p>
            <Link className="btn btn-accent" href="/blog">Start Reading</Link>
          </div>
          <div className="portrait">
            {profileImage ? <img src={profileImage} alt={NAME} width={600} height={648} decoding="async" fetchPriority="high" /> : <div className="portrait-placeholder"><span>Add your photo</span></div>}
            <p>Written by {NAME}</p>
          </div>
        </div>
      </section>

      <section className="proof" aria-label="Results">
        <div className="wrap proof-grid">
          {proof.map(([big, small]) => <div key={big}><strong>{big}</strong><span>{small}</span></div>)}
        </div>
      </section>

      <section className="personal-letter">
        <div className="wrap letter-grid">
          <div className="letter-copy">{personalMessage.split("\n\n").map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        </div>
      </section>

      <section className="proof-story">
        <div className="wrap story-grid">
          <div><p className="section-kicker">Why listen?</p><h2>You Can Do It Too.</h2></div>
          <p>I am on a first class, on a scholarship, and I'm leading the CS & MIS Students' Association (NACOS) and built software that processed millions. Interesting isn't it? It's not magic, there were things I did to get to where I am. Read the blog and find out</p>
        </div>
      </section>

    </main>
  );
}
