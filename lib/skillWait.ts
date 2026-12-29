const MINUTE_MS = 60 * 1000;

// How long a learned skill still waits for its review, rounded up. null once
// it is due. A minute over the hour is still that hour: on a clock that is a
// little slow, a new word would start at 2 hours.
export const skillWait = (nextReviewAt: string, now: Date): string | null => {
  const minutes = Math.ceil(
    (new Date(nextReviewAt).getTime() - now.getTime()) / MINUTE_MS
  );
  if (minutes <= 0) return null;
  return minutes < 60
    ? `Ôn sau ${minutes} phút để mở.`
    : `Ôn sau ${Math.ceil((minutes - 1) / 60)} giờ để mở.`;
};
