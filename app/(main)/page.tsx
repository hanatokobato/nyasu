import { AxiosResponse } from 'axios';
import { sum } from 'lodash';
import ConfirmationSentNotice from '../components/ConfirmationSentNotice';
import DueSummary from './review/components/DueSummary';
import HomeHero from './review/components/HomeHero';
import LevelBars from './review/components/LevelBars';
import WelcomeView from './review/components/WelcomeView';
import { getServerSession, Session } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import { GetApiV1LearningStatistic200Response } from '../../types/api';

import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

const getData = async (session: Session) => {
  const response: AxiosResponse<GetApiV1LearningStatistic200Response> =
    await apiClient.getApiV1LearningStatistic({
      headers: { Authorization: `Bearer ${session.user.auth_token}` },
    });
  return response.data.data!;
};

const Home = async () => {
  const session = await getServerSession(authOptions);
  let content = <WelcomeView />;
  if (session) {
    const {
      word_levels,
      wait_review_count,
      curr_review_count,
      upcoming,
      streak_days,
      studied_today,
    } = await getData(session);
    // Before a first deck there is no review to count down to, so the
    // welcome view asks for one.
    content =
      sum(Object.values(word_levels)) === 0 ? (
        <>
          <ConfirmationSentNotice />
          <WelcomeView />
        </>
      ) : (
        <>
          <ConfirmationSentNotice />
          <HomeHero streakDays={streak_days} studiedToday={studied_today} />
          <LevelBars wordLevels={word_levels} />
          <DueSummary
            currCount={curr_review_count}
            waitCount={wait_review_count}
            upcoming={upcoming}
          />
        </>
      );
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-8 max-lg:py-5">
      {content}
    </div>
  );
};

export default Home;
