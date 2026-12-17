'use client';

export default function LoadingState() {
  return (
    <div className="bg-[#FCFBF8] border border-[#DDD7CA] rounded-2xl p-12 text-center">
      <div className="w-10 h-10 rounded-full border-2 border-[#DDD7CA] border-t-[#1B6B50] animate-spin mx-auto mb-4" />
      <p className="text-sm font-medium text-[#48544F]">İlan kayıtları yükleniyor...</p>
    </div>
  );
}
