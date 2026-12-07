import { ArticleStatus, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const sampleArticles = [
  {
    title: 'Cách sạc xe máy điện đúng cách để pin bền hơn',
    slug: 'cach-sac-xe-may-dien-dung-cach',
    excerpt: 'Hướng dẫn sạc xe máy điện an toàn, dễ áp dụng tại nhà để duy trì hiệu suất pin và chủ động hơn trong mỗi hành trình.',
    content: [
      'Sạc đúng cách là một thói quen nhỏ nhưng có ảnh hưởng lớn đến độ ổn định của xe máy điện. Bạn không cần quy trình phức tạp, chỉ cần tạo một lịch sạc phù hợp và chú ý đến môi trường xung quanh.',
      '![Bộ sạc xe máy điện đặt ở vị trí khô thoáng](/news/cach-sac-xe-may-dien-dung-cach.webp "Sạc xe tại vị trí khô thoáng, có bề mặt phẳng và ổ điện ổn định.")',
      '## Chọn nơi sạc an toàn',
      '- Đặt xe và bộ sạc trên bề mặt phẳng, khô ráo, tránh nắng gắt hoặc nơi có nước đọng.',
      '- Ưu tiên ổ điện chắc chắn, không dùng dây nối quá tải hoặc ổ cắm lỏng.',
      '- Để khu vực sạc thông thoáng và tránh che phủ bộ sạc khi đang hoạt động.',
      '## Quy trình sạc dễ áp dụng',
      'Tắt xe trước khi cắm sạc, kiểm tra đầu nối không bám bụi hoặc ẩm, sau đó cắm theo hướng dẫn đi kèm xe. Khi đèn báo cho biết pin đã đầy, hãy ngắt sạc và cất gọn dây sạc.',
      '## Tránh các thói quen làm gián đoạn việc sử dụng',
      'Không nên để pin cạn kiệt trong thời gian dài. Nếu ít dùng xe, hãy kiểm tra mức pin định kỳ và sạc bổ sung khi cần để xe luôn sẵn sàng cho chuyến đi tiếp theo.',
      '> Lưu ý: Nếu bộ sạc nóng bất thường, có mùi lạ hoặc đèn báo không hoạt động như thường lệ, hãy dừng sạc và liên hệ kỹ thuật viên để được kiểm tra.',
      '[Xem các mẫu xe phù hợp](/xe-moi) để chọn dòng xe đáp ứng tốt quãng đường di chuyển mỗi ngày.',
    ].join('\n\n'),
    thumbnail: '/news/cach-sac-xe-may-dien-dung-cach.webp',
    thumbnailAlt: 'Sạc xe máy điện đúng cách tại nhà',
    category: 'Hướng dẫn sử dụng',
    tags: ['sạc xe điện', 'pin xe điện', 'hướng dẫn sử dụng'],
    author: 'Xe Điện Phương Anh',
    status: ArticleStatus.PUBLISHED,
    featured: true,
    seoTitle: 'Cách sạc xe máy điện đúng cách, an toàn tại nhà',
    seoDescription: 'Các bước sạc xe máy điện an toàn, dễ thực hiện để duy trì pin ổn định và chủ động cho hành trình hằng ngày.',
    readingTime: 3,
    publishedAt: daysAgo(1),
  },
  {
    title: 'Nên chọn VinFast Evo200 hay Feliz S?',
    slug: 'nen-chon-vinfast-evo200-hay-feliz-s',
    excerpt: 'So sánh nhu cầu sử dụng, kiểu dáng và không gian chứa đồ để chọn giữa Evo200 và Feliz S theo nhịp sống của bạn.',
    content: [
      'Evo200 và Feliz S đều phù hợp cho nhu cầu đi lại hằng ngày, nhưng mỗi mẫu xe sẽ hợp với một phong cách sử dụng khác nhau. Thay vì chỉ nhìn vào một thông số, hãy bắt đầu từ quãng đường, người lái và đồ dùng bạn thường mang theo.',
      '![Hai mẫu xe máy điện trong không gian đô thị](/news/nen-chon-vinfast-evo200-hay-feliz-s.webp "So sánh xe theo nhu cầu sử dụng thực tế thay vì chỉ theo kiểu dáng.")',
      '## So sánh nhanh theo nhu cầu',
      '| Tiêu chí | VinFast Evo200 | VinFast Feliz S |',
      '| --- | --- | --- |',
      '| Nhịp đi lại | Phù hợp lịch trình linh hoạt trong phố | Phù hợp người cần sự tiện dụng hằng ngày |',
      '| Kiểu dáng | Gọn gàng, trẻ trung | Thanh lịch, cân đối |',
      '| Không gian chứa đồ | Đủ cho vật dụng cá nhân | Hợp với nhu cầu mang nhiều đồ hơn |',
      '| Người nên cân nhắc | Học sinh, sinh viên, người đi làm gần | Gia đình nhỏ, người đi làm thường xuyên |',
      '## Ba câu hỏi trước khi quyết định',
      '- Bạn di chuyển trung bình bao nhiêu kilômét mỗi ngày?',
      '- Bạn có thường chở thêm đồ dùng, áo mưa hoặc mũ bảo hiểm không?',
      '- Người lái ưu tiên cảm giác gọn nhẹ hay không gian sử dụng tiện lợi?',
      'Hãy ngồi thử xe, thử chống chân và mở cốp trước khi chốt lựa chọn. Cảm giác lái thực tế luôn là thông tin có giá trị nhất.',
      '> Lưu ý: Thông số, màu sắc và phiên bản có thể thay đổi theo thời điểm. Hãy xác nhận cấu hình hiện có với cửa hàng trước khi mua.',
      '[Xem các mẫu xe phù hợp](/xe-moi) và lọc theo ngân sách, nhu cầu đi học hoặc đi làm.',
    ].join('\n\n'),
    thumbnail: '/news/nen-chon-vinfast-evo200-hay-feliz-s.webp',
    thumbnailAlt: 'So sánh VinFast Evo200 và Feliz S',
    category: 'Tư vấn chọn xe',
    tags: ['VinFast Evo200', 'VinFast Feliz S', 'chọn xe điện'],
    author: 'Xe Điện Phương Anh',
    status: ArticleStatus.PUBLISHED,
    featured: false,
    seoTitle: 'Nên chọn VinFast Evo200 hay Feliz S?',
    seoDescription: 'So sánh Evo200 và Feliz S theo nhu cầu đi học, đi làm, kiểu dáng và không gian sử dụng thực tế.',
    readingTime: 4,
    publishedAt: daysAgo(2),
  },
  {
    title: '7 bước chăm sóc xe máy điện mùa mưa',
    slug: '7-buoc-cham-soc-xe-may-dien-mua-mua',
    excerpt: 'Một checklist ngắn giúp bạn giữ xe máy điện sạch, khô và vận hành yên tâm hơn khi di chuyển trong những ngày mưa.',
    content: [
      'Mưa không có nghĩa là bạn phải ngại dùng xe điện. Điều quan trọng là chủ động chăm sóc xe ngay sau khi đi qua đường ướt, đặc biệt ở các khu vực có bùn đất hoặc nước đọng.',
      '![Người dùng lau khô xe máy điện sau cơn mưa](/news/7-buoc-cham-soc-xe-may-dien-mua-mua.webp "Lau khô các vị trí dễ bám nước ngay sau khi về nhà.")',
      '## Checklist sau khi đi mưa',
      '- Lau khô tay lái, yên xe, khu vực ổ khóa và các đầu nối dễ tiếp xúc với nước.',
      '- Quan sát lốp xe, phanh và gầm xe để loại bỏ bùn đất bám lại.',
      '- Đỗ xe ở nơi thoáng, không che kín khi xe còn ẩm.',
      '- Không sạc ngay nếu đầu nối hoặc khu vực sạc chưa khô hoàn toàn.',
      '## Khi nào nên kiểm tra kỹ hơn?',
      'Nếu xe đi qua đoạn ngập sâu, phanh có tiếng kêu lạ hoặc màn hình hiển thị không ổn định, hãy tạm dừng sử dụng và nhờ kỹ thuật viên kiểm tra. Việc xử lý sớm thường giúp tránh phát sinh lỗi lớn hơn.',
      '> Lưu ý: Không dùng vòi xịt áp lực cao trực tiếp vào màn hình, cổng sạc hoặc khu vực điện của xe.',
      '## Chuẩn bị trước mùa mưa',
      'Bạn có thể để sẵn khăn mềm, áo mưa và một lịch kiểm tra lốp định kỳ. Những vật dụng đơn giản này giúp việc chăm xe sau mưa nhanh hơn rất nhiều.',
      '[Xem các mẫu xe phù hợp](/xe-moi) nếu bạn cần một mẫu xe cho lịch trình đô thị hằng ngày.',
    ].join('\n\n'),
    thumbnail: '/news/7-buoc-cham-soc-xe-may-dien-mua-mua.webp',
    thumbnailAlt: 'Chăm sóc xe máy điện sau khi đi mưa',
    category: 'Bảo dưỡng xe',
    tags: ['bảo dưỡng xe điện', 'xe điện mùa mưa', 'chăm sóc xe'],
    author: 'Xe Điện Phương Anh',
    status: ArticleStatus.PUBLISHED,
    featured: false,
    seoTitle: '7 bước chăm sóc xe máy điện mùa mưa',
    seoDescription: 'Checklist chăm sóc xe máy điện sau khi đi mưa: lau khô, kiểm tra lốp, phanh và bảo vệ khu vực sạc.',
    readingTime: 3,
    publishedAt: daysAgo(3),
  },
  {
    title: 'Chọn xe máy điện cho học sinh: 6 tiêu chí cần xem',
    slug: 'chon-xe-may-dien-cho-hoc-sinh',
    excerpt: 'Từ chiều cao yên, khả năng điều khiển đến quãng đường di chuyển, đây là các tiêu chí nên cân nhắc khi chọn xe điện cho học sinh.',
    content: [
      'Một chiếc xe phù hợp với học sinh không chỉ là chiếc xe có kiểu dáng đẹp. Khả năng chống chân, sự dễ điều khiển và lịch trình di chuyển hằng ngày mới là các yếu tố cần ưu tiên.',
      '![Học sinh tham khảo xe máy điện tại cửa hàng](/news/chon-xe-may-dien-cho-hoc-sinh.webp "Nên ngồi thử và thao tác thử các nút điều khiển trước khi chọn xe.")',
      '## Sáu tiêu chí nên kiểm tra',
      '- Chiều cao yên và tư thế chống chân của người lái.',
      '- Khối lượng xe, bán kính quay đầu và cảm giác dắt xe.',
      '- Quãng đường đi học, đi thêm lớp hoặc hoạt động cuối tuần.',
      '- Khả năng chở sách vở, áo mưa và mũ bảo hiểm.',
      '- Hệ thống đèn, phanh và gương chiếu hậu.',
      '- Chính sách bảo hành, điểm hỗ trợ và hướng dẫn sử dụng rõ ràng.',
      '## Hãy để người lái trực tiếp trải nghiệm',
      'Khi đến xem xe, hãy để học sinh tự ngồi thử, chống chân, dựng chân chống và làm quen với tay lái. Việc này giúp gia đình chọn được mẫu xe vừa vặn hơn thay vì chỉ chọn theo hình ảnh.',
      '> Lưu ý: Phụ huynh nên tìm hiểu quy định giao thông hiện hành và chọn xe phù hợp với độ tuổi, giấy phép lái xe nếu có yêu cầu.',
      '[Xem các mẫu xe phù hợp](/xe-moi) để so sánh các lựa chọn theo nhu cầu đi học.',
    ].join('\n\n'),
    thumbnail: '/news/chon-xe-may-dien-cho-hoc-sinh.webp',
    thumbnailAlt: 'Học sinh trải nghiệm xe máy điện',
    category: 'Tư vấn chọn xe',
    tags: ['xe điện học sinh', 'chọn xe điện', 'kinh nghiệm mua xe'],
    author: 'Xe Điện Phương Anh',
    status: ArticleStatus.PUBLISHED,
    featured: false,
    seoTitle: 'Chọn xe máy điện cho học sinh: 6 tiêu chí',
    seoDescription: '6 tiêu chí chọn xe máy điện cho học sinh: chiều cao yên, điều khiển, quãng đường, an toàn và hỗ trợ sau mua.',
    readingTime: 4,
    publishedAt: daysAgo(4),
  },
  {
    title: 'Lịch bảo dưỡng xe máy điện: mốc kiểm tra dễ nhớ',
    slug: 'lich-bao-duong-xe-may-dien',
    excerpt: 'Lưu lại lịch kiểm tra đơn giản theo tuần, theo tháng và theo lần sử dụng để xe máy điện luôn sẵn sàng trên mỗi hành trình.',
    content: [
      'Bảo dưỡng định kỳ không cần phải chờ đến khi xe có dấu hiệu bất thường. Một lịch kiểm tra ngắn sẽ giúp bạn nhận ra những thay đổi nhỏ ở lốp, phanh hoặc hệ thống chiếu sáng sớm hơn.',
      '![Kỹ thuật viên kiểm tra xe máy điện](/news/lich-bao-duong-xe-may-dien.webp "Kiểm tra định kỳ giúp phát hiện sớm các dấu hiệu cần bảo dưỡng.")',
      '## Mốc kiểm tra gợi ý',
      '| Thời điểm | Hạng mục nên xem |',
      '| --- | --- |',
      '| Mỗi tuần | Áp suất lốp, đèn, còi và bề mặt xe |',
      '| Mỗi tháng | Phanh, độ rơ tay lái, lốp và các đầu nối dễ quan sát |',
      '| Trước chuyến đi xa | Mức pin, lốp, phanh, đèn và vật dụng an toàn |',
      '## Dấu hiệu nên đặt lịch kiểm tra',
      '- Xe phát ra tiếng kêu lạ khi chạy hoặc khi bóp phanh.',
      '- Tầm hoạt động thay đổi rõ rệt so với thói quen sử dụng.',
      '- Lốp mòn không đều, tay lái nặng hoặc đèn báo không ổn định.',
      '> Lưu ý: Lịch bảo dưỡng cụ thể nên ưu tiên theo sổ hướng dẫn của từng dòng xe và tư vấn từ kỹ thuật viên.',
      'Ghi chú các lần kiểm tra vào điện thoại là cách đơn giản để không bỏ sót mốc quan trọng.',
      '[Xem các mẫu xe phù hợp](/xe-moi) hoặc liên hệ cửa hàng khi bạn cần tư vấn trước khi bảo dưỡng.',
    ].join('\n\n'),
    thumbnail: '/news/lich-bao-duong-xe-may-dien.webp',
    thumbnailAlt: 'Kiểm tra và bảo dưỡng xe máy điện định kỳ',
    category: 'Bảo dưỡng xe',
    tags: ['bảo dưỡng xe điện', 'kiểm tra xe', 'lịch bảo dưỡng'],
    author: 'Xe Điện Phương Anh',
    status: ArticleStatus.PUBLISHED,
    featured: false,
    seoTitle: 'Lịch bảo dưỡng xe máy điện dễ nhớ',
    seoDescription: 'Gợi ý lịch kiểm tra xe máy điện theo tuần, tháng và trước chuyến đi xa để sử dụng xe chủ động hơn.',
    readingTime: 3,
    publishedAt: daysAgo(5),
  },
  {
    title: '8 thói quen đi xe điện tiết kiệm năng lượng mỗi ngày',
    slug: 'thoi-quen-di-xe-dien-tiet-kiem-nang-luong',
    excerpt: 'Đi đều ga, kiểm tra lốp và chủ động lịch sạc là những thói quen đơn giản giúp hành trình xe điện ổn định và tiết kiệm hơn.',
    content: [
      'Hiệu quả sử dụng xe điện được tạo nên từ những thói quen rất đời thường. Bạn không cần thay đổi lịch đi lại, chỉ cần chú ý vài điểm trong cách vận hành và chuẩn bị xe.',
      '![Người dùng đi xe máy điện trên đường phố](/news/thoi-quen-di-xe-dien-tiet-kiem-nang-luong.webp "Đi đều ga và quan sát giao thông giúp hành trình êm ái hơn.")',
      '## Những thói quen nên duy trì',
      '- Đi đều ga, hạn chế tăng tốc hoặc phanh gấp khi không cần thiết.',
      '- Giữ áp suất lốp theo khuyến nghị để xe vận hành ổn định.',
      '- Sắp xếp lộ trình hợp lý và chủ động sạc trước khi cần dùng xe.',
      '- Tránh chở quá nhiều đồ vượt nhu cầu sử dụng thông thường.',
      '- Kiểm tra nhanh đèn, phanh và lốp trước khi khởi hành.',
      '## Mẹo cho hành trình trong phố',
      'Quan sát xa để giảm các pha tăng giảm tốc đột ngột, đồng thời chọn tốc độ phù hợp với đoạn đường. Thói quen lái xe nhẹ nhàng vừa tạo cảm giác an toàn, vừa giúp bạn chủ động hơn với mức pin.',
      '> Lưu ý: Quãng đường thực tế có thể khác nhau theo tải trọng, địa hình, thời tiết, tốc độ và tình trạng xe.',
      '[Xem các mẫu xe phù hợp](/xe-moi) cho nhu cầu đi làm, đi học hoặc di chuyển nội thành.',
    ].join('\n\n'),
    thumbnail: '/news/thoi-quen-di-xe-dien-tiet-kiem-nang-luong.webp',
    thumbnailAlt: 'Di chuyển bằng xe máy điện trong đô thị',
    category: 'Kinh nghiệm sử dụng',
    tags: ['tiết kiệm pin', 'kinh nghiệm xe điện', 'di chuyển đô thị'],
    author: 'Xe Điện Phương Anh',
    status: ArticleStatus.PUBLISHED,
    featured: false,
    seoTitle: '8 thói quen đi xe điện tiết kiệm năng lượng',
    seoDescription: '8 thói quen dùng xe điện hiệu quả: đi đều ga, kiểm tra lốp, chủ động lịch sạc và chuẩn bị lộ trình.',
    readingTime: 3,
    publishedAt: daysAgo(6),
  },
  {
    title: 'Trước khi ghé cửa hàng xem xe điện, bạn cần chuẩn bị gì?',
    slug: 'chuan-bi-truoc-khi-ghe-cua-hang-xem-xe-dien',
    excerpt: 'Một danh sách chuẩn bị ngắn giúp buổi xem xe tại cửa hàng hiệu quả hơn: ngân sách, quãng đường đi lại và các câu hỏi nên hỏi.',
    content: [
      'Dành vài phút chuẩn bị trước khi đến cửa hàng giúp bạn so sánh xe nhanh và đúng nhu cầu hơn. Bạn sẽ không cần nhớ mọi thông số, chỉ cần có những câu hỏi đúng.',
      '![Khách hàng tìm hiểu xe máy điện tại cửa hàng](/news/chuan-bi-truoc-khi-ghe-cua-hang-xem-xe-dien.webp "Chuẩn bị nhu cầu thực tế giúp buổi xem xe tại cửa hàng hiệu quả hơn.")',
      '## Mang theo ba thông tin quan trọng',
      '- Ngân sách dự kiến, bao gồm các khoản bạn muốn tính trước.',
      '- Quãng đường đi lại trong một ngày và nơi thường sạc xe.',
      '- Chiều cao, nhu cầu chở đồ và số người thường sử dụng xe.',
      '## Các câu hỏi nên trao đổi',
      'Bạn có thể hỏi về phiên bản đang có, màu sắc, thời gian bàn giao, chế độ bảo hành và hướng dẫn chăm xe. Nếu còn phân vân giữa hai mẫu, hãy đề nghị được ngồi thử và so sánh tư thế lái trực tiếp.',
      '## Đừng bỏ qua trải nghiệm thực tế',
      'Hãy thử thao tác chân chống, mở cốp, kiểm tra vị trí nút bấm và khả năng chống chân. Những chi tiết nhỏ này ảnh hưởng nhiều đến sự thoải mái trong suốt thời gian dùng xe.',
      '> Lưu ý: Thông tin tồn kho, ưu đãi và phiên bản có thể thay đổi theo thời điểm. Hãy xác nhận trực tiếp với cửa hàng.',
      '[Xem các mẫu xe phù hợp](/xe-moi) trước khi ghé cửa hàng để có danh sách tham khảo ban đầu.',
    ].join('\n\n'),
    thumbnail: '/news/chuan-bi-truoc-khi-ghe-cua-hang-xem-xe-dien.webp',
    thumbnailAlt: 'Khách hàng xem xe máy điện tại cửa hàng',
    category: 'Tin cửa hàng',
    tags: ['tin cửa hàng', 'xem xe điện', 'tư vấn mua xe'],
    author: 'Xe Điện Phương Anh',
    status: ArticleStatus.PUBLISHED,
    featured: false,
    seoTitle: 'Chuẩn bị gì trước khi ghé cửa hàng xem xe điện?',
    seoDescription: 'Checklist trước khi xem xe điện: ngân sách, quãng đường, nhu cầu sử dụng và các câu hỏi nên trao đổi tại cửa hàng.',
    readingTime: 3,
    publishedAt: daysAgo(7),
  },
  {
    title: 'Kiểm tra xe máy điện trước chuyến đi xa: checklist 5 phút',
    slug: 'kiem-tra-xe-may-dien-truoc-chuyen-di-xa',
    excerpt: 'Checklist 5 phút trước chuyến đi xa giúp bạn chủ động kiểm tra pin, lốp, phanh, đèn và vật dụng cần thiết cho hành trình.',
    content: [
      'Trước chuyến đi xa hơn ngày thường, một lần kiểm tra nhanh sẽ giúp bạn yên tâm hơn trên đường. Hãy làm việc này khi còn đủ thời gian để xử lý nếu phát hiện điểm chưa ổn.',
      '![Kiểm tra lốp và đèn xe máy điện trước chuyến đi](/news/kiem-tra-xe-may-dien-truoc-chuyen-di-xa.webp "Dành năm phút kiểm tra xe trước khi bắt đầu hành trình.")',
      '## Checklist năm phút',
      '- Kiểm tra mức pin và lên kế hoạch điểm dừng hoặc điểm sạc nếu cần.',
      '- Quan sát lốp xe, đảm bảo không có vật nhọn cắm vào lốp.',
      '- Bóp thử phanh trước và sau, kiểm tra đèn pha, đèn hậu và xi nhan.',
      '- Mang theo điện thoại, giấy tờ cần thiết, áo mưa và nước uống.',
      '## Lên kế hoạch phù hợp với xe',
      'Chọn tuyến đường dễ di chuyển, ưu tiên nghỉ ngơi khi thấy mệt và giữ khoảng cách an toàn. Nếu hành trình có nhiều đoạn dốc hoặc chở thêm đồ, bạn nên chủ động tính thêm biên độ cho mức pin.',
      '> Lưu ý: Không nên tiếp tục chuyến đi nếu xe có cảnh báo bất thường, lốp non rõ rệt hoặc phanh hoạt động thiếu ổn định.',
      '## Sau khi về nhà',
      'Lau sạch bụi bẩn, quan sát nhanh lốp và sạc xe theo nhu cầu. Một ghi chú ngắn về quãng đường thực tế cũng sẽ giúp bạn lên kế hoạch tốt hơn cho lần đi sau.',
      '[Xem các mẫu xe phù hợp](/xe-moi) khi bạn cần tư vấn mẫu xe cho lịch trình di chuyển dài hơn.',
    ].join('\n\n'),
    thumbnail: '/news/kiem-tra-xe-may-dien-truoc-chuyen-di-xa.webp',
    thumbnailAlt: 'Kiểm tra xe máy điện trước chuyến đi xa',
    category: 'Hướng dẫn sử dụng',
    tags: ['đi xe điện xa', 'kiểm tra xe', 'an toàn giao thông'],
    author: 'Xe Điện Phương Anh',
    status: ArticleStatus.PUBLISHED,
    featured: false,
    seoTitle: 'Checklist kiểm tra xe điện trước chuyến đi xa',
    seoDescription: 'Checklist 5 phút kiểm tra xe máy điện trước chuyến đi xa: pin, lốp, phanh, đèn và các vật dụng cần thiết.',
    readingTime: 3,
    publishedAt: daysAgo(8),
  },
];

function isObviousPublicTestArticle(article: { title: string; content: string; excerpt: string }) {
  const title = article.title.trim().toLocaleLowerCase('vi-VN');
  const content = article.content.replace(/<[^>]*>/g, '').replace(/\s+/g, '').toLocaleLowerCase('vi-VN');
  const excerpt = article.excerpt.replace(/\s+/g, '').toLocaleLowerCase('vi-VN');
  const trivialBody = /^(d|test|demo|a){3,}$/.test(content);

  return title === 'test đăng bài' && (trivialBody || (!excerpt && content.length < 20));
}

async function archiveKnownTestArticle() {
  const candidates = await prisma.article.findMany({
    where: {
      title: { equals: 'test đăng bài', mode: 'insensitive' },
      deletedAt: null,
      status: { not: ArticleStatus.ARCHIVED },
    },
    select: { id: true, title: true, content: true, excerpt: true },
  });
  const testIds = candidates.filter(isObviousPublicTestArticle).map((article) => article.id);

  if (testIds.length === 0) return 0;

  const result = await prisma.article.updateMany({
    where: { id: { in: testIds } },
    data: { status: ArticleStatus.ARCHIVED, featured: false },
  });
  return result.count;
}

async function main() {
  console.log('🌱 Bắt đầu thêm dữ liệu mẫu cho Tin tức & Blog...');

  const archivedCount = await archiveKnownTestArticle();
  if (archivedCount > 0) {
    console.log(`🗃️  Đã lưu trữ ${archivedCount} bài kiểm thử công khai. Bài không bị xóa và vẫn xem được trong admin.`);
  }

  let createdCount = 0;
  let skippedCount = 0;
  let optimizedAssetCount = 0;

  for (const article of sampleArticles) {
    const existing = await prisma.article.findUnique({
      where: { slug: article.slug },
      select: { id: true, thumbnail: true, content: true },
    });

    if (existing) {
      const legacyThumbnail = article.thumbnail.replace(/\.webp$/, '.png');
      if (existing.thumbnail === legacyThumbnail) {
        await prisma.article.update({
          where: { id: existing.id },
          data: {
            thumbnail: article.thumbnail,
            content: existing.content.replaceAll(legacyThumbnail, article.thumbnail),
          },
        });
        optimizedAssetCount += 1;
      }
      skippedCount += 1;
      continue;
    }

    await prisma.article.create({ data: article });
    createdCount += 1;
  }

  console.log(`✅ Đã tạo ${createdCount} bài mẫu, giữ nguyên ${skippedCount} bài đã có cùng slug.`);
  if (optimizedAssetCount > 0) console.log(`⚡ Đã cập nhật ${optimizedAssetCount} bài sang ảnh WebP tối ưu.`);
  console.log('🖼️  Ảnh cover dùng đường dẫn /news/<slug>.webp trong frontend.');
  console.log('🎉 Hoàn tất seed tin tức. Có thể chạy lại lệnh này an toàn; nội dung bài đã có sẽ không bị ghi đè.');
}

main()
  .catch((error: unknown) => {
    console.error('❌ Seed tin tức thất bại:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
