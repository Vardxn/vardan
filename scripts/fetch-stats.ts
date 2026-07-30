import axios from "axios";
import { graphql } from "@octokit/graphql";
import { ProfileStats } from "./types";
import config from "../config/config.json";

const GITHUB_TOKEN = process.env.GH_TOKEN || "";
const WAKATIME_API_KEY = process.env.WAKATIME_API_KEY || "";

const graphqlWithAuth = graphql.defaults({
  headers: {
    authorization: `token ${GITHUB_TOKEN}`,
  },
});

export async function fetchGitHubStats(): Promise<ProfileStats["github"]> {
  const query = `
    query($login: String!) {
      user(login: $login) {
        followers { totalCount }
        repositories(first: 100, ownerAffiliations: OWNER) {
          nodes {
            stargazerCount
          }
        }
        contributionsCollection {
          contributionCalendar {
            totalContributions
          }
        }
        pullRequests(states: MERGED) {
          totalCount
        }
        issues {
          totalCount
        }
      }
    }
  `;

  try {
    const response: any = await graphqlWithAuth(query, { login: config.username });
    const user = response.user;
    
    const stars = user.repositories.nodes.reduce(
      (acc: number, repo: { stargazerCount: number }) => acc + repo.stargazerCount,
      0
    );

    return {
      stars,
      followers: user.followers.totalCount,
      commitsThisYear: user.contributionsCollection.contributionCalendar.totalContributions,
      prsMerged: user.pullRequests.totalCount,
      issuesOpened: user.issues.totalCount,
    };
  } catch (error) {
    console.error("Error fetching GitHub stats:", error);
    return { stars: 0, followers: 0, commitsThisYear: 0, prsMerged: 0, issuesOpened: 0 };
  }
}

export async function fetchWakaTimeStats(): Promise<ProfileStats["wakatime"]> {
  if (!WAKATIME_API_KEY) {
    return { weeklyHours: "N/A", topLanguages: [] };
  }
  
  try {
    const encodedKey = Buffer.from(WAKATIME_API_KEY).toString("base64");
    const res = await axios.get(
      `https://wakatime.com/api/v1/users/current/stats/last_7_days`,
      {
        headers: { Authorization: `Basic ${encodedKey}` },
      }
    );

    const data = res.data.data;
    const topLanguages = (data.languages || [])
      .slice(0, 5)
      .map((lang: any) => ({ name: lang.name, percent: Math.round(lang.percent) }));

    return {
      weeklyHours: data.human_readable_total || "0 hrs",
      topLanguages,
    };
  } catch (error) {
    console.error("Error fetching WakaTime stats:", error);
    return { weeklyHours: "N/A", topLanguages: [] };
  }
}

export async function checkPortfolioStatus(): Promise<ProfileStats["portfolioStatus"]> {
  try {
    const res = await axios.get(config.portfolioUrl, { timeout: 5000 });
    return {
      online: res.status >= 200 && res.status < 300,
      statusCode: res.status,
    };
  } catch {
    return { online: false, statusCode: 500 };
  }
}
