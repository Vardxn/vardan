export interface ProfileStats {
  github: {
    stars: number;
    followers: number;
    commitsThisYear: number;
    prsMerged: number;
    issuesOpened: number;
  };
  wakatime: {
    weeklyHours: string;
    topLanguages: Array<{ name: string; percent: number }>;
  };
  portfolioStatus: {
    online: boolean;
    statusCode: number;
  };
  monkeytype: {
    wpm: number;
    highestWpm: number;
    accuracy: number;
    testsCompleted: number;
    timeTypedHrs: number;
  };
  lastUpdated: string;
}
