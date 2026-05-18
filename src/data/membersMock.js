/**
 * Mock thành viên — sau thay bằng API.
 * Avatar: DiceBear (SVG), seed cố định theo id.
 */

const avatar = (seed) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=0f172a`

export const membersMock = [
  {
    id: 'mq',
    name: 'Minh Quân',
    birthDate: '1994-03-22',
    position: 'Thủ môn',
    shirtNumber: 1,
    avatar: avatar('mq-acme'),
  },
  {
    id: 'hd',
    name: 'Hải Đăng',
    birthDate: '1996-11-08',
    position: 'Hậu vệ',
    shirtNumber: 4,
    avatar: avatar('hd-acme'),
  },
  {
    id: 'tk',
    name: 'Tuấn Kiệt',
    birthDate: '1995-07-19',
    position: 'Hậu vệ',
    shirtNumber: 5,
    avatar: avatar('tk-acme'),
  },
  {
    id: 'lt',
    name: 'Lê Trọng',
    birthDate: '1998-01-30',
    position: 'Hậu vệ',
    shirtNumber: 3,
    avatar: avatar('lt-acme'),
  },
  {
    id: 'pn',
    name: 'Phương Nam',
    birthDate: '1997-09-14',
    position: 'Tiền vệ',
    shirtNumber: 8,
    avatar: avatar('pn-acme'),
  },
  {
    id: 'gh',
    name: 'Gia Huy',
    birthDate: '1999-04-02',
    position: 'Tiền vệ',
    shirtNumber: 10,
    avatar: avatar('gh-acme'),
  },
  {
    id: 'da',
    name: 'Đức Anh',
    birthDate: '2000-12-21',
    position: 'Tiền vệ cánh',
    shirtNumber: 7,
    avatar: avatar('da-acme'),
  },
  {
    id: 'nv',
    name: 'Ngọc Vũ',
    birthDate: '1996-06-06',
    position: 'Tiền vệ cánh',
    shirtNumber: 17,
    avatar: avatar('nv-acme'),
  },
  {
    id: 'bc',
    name: 'Bảo Châu',
    birthDate: '1998-02-28',
    position: 'Tiền đạo',
    shirtNumber: 9,
    avatar: avatar('bc-acme'),
  },
  {
    id: 'kv',
    name: 'Khánh Vy',
    birthDate: '1997-10-11',
    position: 'Tiền đạo',
    shirtNumber: 11,
    avatar: avatar('kv-acme'),
  },
  {
    id: 'ht',
    name: 'Hoàng Thịnh',
    birthDate: '1995-05-05',
    position: 'Tiền đạo',
    shirtNumber: 19,
    avatar: avatar('ht-acme'),
  },
  {
    id: 'ak',
    name: 'An Khang',
    birthDate: '2001-08-16',
    position: 'Tiền vệ',
    shirtNumber: 6,
    avatar: avatar('ak-acme'),
  },
]

/** Thứ tự hiển thị filter (có trong data). */
export const positionFilterOrder = [
  'Thủ môn',
  'Hậu vệ',
  'Tiền vệ',
  'Tiền vệ cánh',
  'Tiền đạo',
]
