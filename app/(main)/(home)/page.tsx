import { AxiosResponse } from 'axios';
import { sum } from 'lodash';
import ConfirmationSentNotice from '../../components/ConfirmationSentNotice';
import DueSummary from '../review/components/DueSummary';
import EncounterCard from '../review/components/EncounterCard';
import HomeHero from '../review/components/HomeHero';
import LevelBars from '../review/components/LevelBars';
import PartnerCard from '../review/components/PartnerCard';
import StoryBox from '../review/components/StoryBox';
import WelcomeView from '../review/components/WelcomeView';
import WriteBox from '../review/components/WriteBox';
import { getServerSession, Session } from 'next-auth';
import Link from 'next/link';
import { authOptions } from '../../api/auth/[...nextauth]/route';
import { GetApiV1LearningStatistic200Response } from '../../../types/api';

import { buildApiClient } from '../../../lib/apiClient';
import { isJustCaught } from '../../../lib/pokedex';
import { loadPokedexToday } from '../../../lib/pokedexApi';
import { serverApiCall } from '../../../lib/serverApi';

const apiClient = buildApiClient();

const getData = async (session: Session) => {
  const response: AxiosResponse<GetApiV1LearningStatistic200Response> =
    await serverApiCall(() =>
      apiClient.getApiV1LearningStatistic({
        headers: { Authorization: `Bearer ${session.user.auth_token}` },
      })
    );
  return response.data.data!;
};

const Home = async () => {
  const session = await getServerSession(authOptions);
  let content = <WelcomeView />;
  let dashboard = false;
  if (session) {
    const [
      {
        word_levels,
        wait_review_count,
        curr_review_count,
        upcoming,
        streak_days,
        studied_today,
      },
      today,
    ] = await Promise.all([
      getData(session),
      loadPokedexToday(session.user.auth_token),
    ]);
    const encounter = today && (
      <EncounterCard
        today={today}
        dueCount={curr_review_count}
        justCaught={isJustCaught(today, new Date())}
      />
    );
    const skillsDue = today?.skills_due ?? 0;
    // Before a first deck there is no review to count down to, so the
    // welcome view asks for one.
    const learned = sum(Object.values(word_levels));
    dashboard = learned > 0;
    content = dashboard ? (
      <>
        <ConfirmationSentNotice />
        <HomeHero streakDays={streak_days} studiedToday={studied_today} />
        {/* What to do now comes first. From lg it takes the left column and
            the partner and the word levels the right one. */}
        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <div className="flex flex-col gap-4">
            <DueSummary
              currCount={curr_review_count}
              waitCount={wait_review_count}
              upcoming={upcoming}
            />
            {encounter}
            <WriteBox />
            {/* A story needs three of the learner's words. */}
            {learned >= 3 && <StoryBox />}
          </div>
          <div className="flex flex-col gap-4">
            {/* An API without partners yet sends neither field. */}
            {today && (
              <PartnerCard
                partner={today.partner ?? null}
                canPick={today.can_pick_partner ?? false}
              />
            )}
            {skillsDue > 0 && (
              <Link
                href="/pokedex/review"
                className="px-5 py-1 font-extrabold text-action-dark hover:underline"
              >
                {skillsDue} từ kỹ năng cần ôn →
              </Link>
            )}
            <LevelBars wordLevels={word_levels} />
          </div>
        </div>
      </>
    ) : (
      <>
        <ConfirmationSentNotice />
        <WelcomeView />
        {encounter}
      </>
    );
  }

  return (
    <div
      className={`mx-auto flex max-w-xl flex-col gap-4 px-4 py-8 max-lg:py-5 ${
        dashboard ? 'lg:max-w-5xl' : ''
      }`}
    >
      {content}
    </div>
  );
};

export default Home;
