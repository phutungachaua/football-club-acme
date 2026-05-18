/** Mock dữ liệu trang chủ — thay bằng API/CMS sau. */

export const homeBanner = {
  eyebrow: 'Mùa giải 2026 · Hạng phong trào',
  title: 'ACME FC',
  highlight: 'Chơi vì đam mê — thắng bằng kỷ luật.',
  description:
    'Đội bóng phong trào gắn kết cộng đồng: lối chơi pressing có kiểm soát, thể lực ổn định và tinh thần fair-play xuyên suốt.',
  backgroundImage:
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=2400&q=80',
  nextMatch: {
    label: 'Trận kế tiếp',
    when: 'CN, 18/05 · 16:00',
    where: 'Sân 7 — Khu thể thao ACME',
    versus: 'vs Phoenix United (demo)',
  },
  primaryCta: { label: 'Ghi danh thử viện', to: '/register' },
  secondaryCta: { label: 'Xem quy chế', to: '/rules' },
}

export const homeSliderImages = [
  {
    id: 's1',
    src: 'https://images.unsplash.com/photo-1522778119023-d59af1a9620b?auto=format&fit=crop&w=1600&q=80',
    alt: 'Khán đài sân vận động dưới ánh đèn',
    caption: 'Không khí sân nhà — năng lượng tích cực mỗi trận.',
  },
  {
    id: 's2',
    src: 'https://images.unsplash.com/photo-1551957967-d71685c67dd7?auto=format&fit=crop&w=1600&q=80',
    alt: 'Bóng đá trên sân cỏ',
    caption: 'Tập trung kỹ thuật và phối hợp nhóm.',
  },
  {
    id: 's3',
    src: 'https://images.unsplash.com/photo-1431324155629-1a6d1af37842?auto=format&fit=crop&w=1600&q=80',
    alt: 'Sân vận động từ trên cao',
    caption: 'Mục tiêu dài hạn: bền bỉ — không chỉ một mùa giải.',
  },
  {
    id: 's4',
    src: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1600&q=80',
    alt: 'Giày bóng đá và bóng trên cỏ',
    caption: 'Chuẩn bị kỹ: giày, nước, khởi động đủ bài.',
  },
]

export const homeStats = [
  { label: 'Thành viên đăng ký', value: '32+' },
  { label: 'Trận / mùa', value: '24' },
  { label: 'Fair play', value: '100%' },
]

export const homeIntro = {
  eyebrow: 'Giới thiệu',
  title: 'Câu lạc bộ dành cho người yêu bóng đá nghiêm túc… theo cách vui.',
  lead:
    'ACME FC hình thành từ nhóm bạn cùng công ty, sau đó mở rộng thành cộng đồng đa dạng: sinh viên, dân văn phòng, freelancer — miễn là tôn trọng lịch tập và đồng đội.',
  paragraphs: [
    'Chúng tôi tập 2 buổi/tuần, có giáo án rõ ràng và luân phiên vị trí để mọi người hiểu game hơn sau mỗi tháng.',
    'Ban chủ nhiệm gồm đội trưởng, trợ lý chiến thuật và người phụ trách vận hành — minh bạch chi phí sân, áo đấu và quỹ đội.',
  ],
  highlights: [
    { title: 'Lối chơi', text: '4-3-3 linh hoạt, pressing vừa sức, chuyển trạng thái nhanh.' },
    { title: 'Con người', text: 'Ưu tiên gắn kết: sinh hoạt định kỳ, media nội bộ, họp nhẹ đầu mùa.' },
  ],
  image:
    'https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&w=1200&q=80',
  imageAlt: 'Đội bóng chụp ảnh kỷ niệm trên sân',
}

export const homeTeamSpirit = {
  eyebrow: 'Tinh thần đội bóng',
  title: 'Những điều không thể đo bằng… chỉ số xG',
  subtitle:
    'Chúng tôi tin vào văn hóa sân cỏ: kỷ luật tự giác, tiếng nói tích cực và trách nhiệm với cộng đồng.',
  pillars: [
    {
      id: 'p1',
      name: 'Kỷ luật',
      summary: 'Đúng giờ, đúng vai trò, đúng năng lượng cho trận kế tiếp.',
      detail:
        'Mỗi người chịu trách nhiệm với phần việc nhỏ: dọn rác sau tập, báo vắng sớm, hỗ trợ đồng đội mới.',
    },
    {
      id: 'p2',
      name: 'Đoàn kết',
      summary: 'Thắng cùng ăn mừng — thua cùng rút kinh nghiệm.',
      detail:
        'Không đổ lỗi cá nhân công khai; mọi nhận xét chiến thuật đều hướng tới hành vi có thể cải thiện.',
    },
    {
      id: 'p3',
      name: 'Tiến bộ',
      summary: 'Mỗi tuần tốt hơn một chút — không cần hoàn hảo ngay.',
      detail:
        'Video ngắn sau trận (khi có), checklist kỹ năng cá nhân, mục tiểu thể lực theo chủ đề 4 tuần.',
    },
    {
      id: 'p4',
      name: 'Fair play',
      summary: 'Tôn trọng trọng tài, đối thủ và khán giả.',
      detail:
        'Không cổ vũ tiêu cực; ưu tiên an toàn — va chạm thể thao, không triệt hạ.',
    },
  ],
  quote: {
    text: 'Chúng tôi không chỉ chạy theo bóng — chúng tôi chạy vì nhau.',
    author: 'Đội trưởng ACME FC (mock)',
  },
}
