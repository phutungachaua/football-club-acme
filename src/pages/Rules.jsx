const sections = [
  {
    title: 'I. Cam kết chung',
    items: [
      'Tham gia đầy đủ buổi khởi động và hồi phục theo hướng dẫn BHL.',
      'Không cổ vũ bạo lực, không phân biệt — mọi thành viên đều được tôn trọng.',
      'Giữ vệ sinh khu vực thay đồ và sân tập.',
    ],
  },
  {
    title: 'II. Điểm danh & vắng mặt',
    items: [
      'Thông báo vắng trước 12h để BHL sắp xếp nhân sự.',
      'Ba buổi liên tiếp không báo vắng có thể xem xét lại suất thi đấu.',
    ],
  },
  {
    title: 'III. Trang phục & an toàn',
    items: [
      'Giày đinh phù hợp mặt sân; bảo vệ ống chân khuyến khích.',
      'Đồng phục thi đấu theo mùa — mượn áo dự bị khi cần.',
    ],
  },
  {
    title: 'IV. Hành vi trên sân',
    items: [
      'Không cố tình triệt hạ; tranh cãi quá mức sẽ được nhắc nhở công khai.',
      'Tuân thủ quyết định của trọng tài và đại diện đội.',
    ],
  },
]

export default function Rules() {
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <header className="space-y-3 text-center sm:text-left">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-lime-300">
          Nội quy
        </p>
        <h1 className="font-display text-4xl tracking-wide text-white sm:text-5xl">
          Quy chế CLB
        </h1>
        <p className="text-slate-400">
          Bản tóm tắt để làm việc nội bộ — nội dung chi tiết sẽ cập nhật khi có Đại hội
          thành viên.
        </p>
      </header>

      <div className="space-y-6">
        {sections.map((block) => (
          <section
            key={block.title}
            className="rounded-3xl border border-white/10 bg-slate-900/40 p-6 sm:p-8"
          >
            <h2 className="font-display text-2xl text-white">{block.title}</h2>
            <ul className="mt-4 list-inside list-disc space-y-2 text-slate-300 marker:text-lime-400">
              {block.items.map((item) => (
                <li key={item} className="pl-1">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
