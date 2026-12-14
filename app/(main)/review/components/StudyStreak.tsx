interface IProps {
  streakDays: number;
  studiedToday: boolean;
}

const StudyStreak = ({ streakDays, studiedToday }: IProps) => {
  return (
    <div className="text-center mb-10">
      {streakDays > 0 && (
        <p className="font-bold text-2xl">🔥 Chuỗi {streakDays} ngày</p>
      )}
      {!studiedToday && (
        <p className="mt-2 text-zinc-500">
          Học hoặc ôn tập hôm nay để {streakDays > 0 ? 'giữ' : 'bắt đầu'} chuỗi.
        </p>
      )}
    </div>
  );
};

export default StudyStreak;
