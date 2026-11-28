/* ==========================================================================
   Ôn Thi Khoa Học Trái Đất (GE1013) — Dữ liệu Lý thuyết 6 Chương (theory_data.js)
   Biên tập trực quan từ "Lý thuyết KHTD.docx" • Khớp 100% với 6 Chương Trắc nghiệm
   Chạy hoàn toàn Offline qua window.THEORY_DATA (không lỗi CORS)
   ========================================================================== */

window.THEORY_DATA = {
  courseTitle: 'Khoa học Trái Đất (GE1013)',
  documentTitle: 'Bản đồ Lý thuyết Khoa học Trái Đất (GE1013) & Giải phẫu bẫy trắc nghiệm LMS',
  overview:
    'Môn Khoa học Trái Đất (GE1013) khảo sát Trái Đất như một hệ thống động lực học gồm **4 quyển** tương tác chặt chẽ: **Thạch quyển (Geosphere)**, **Khí quyển (Atmosphere)**, **Thủy quyển (Hydrosphere)** và **Sinh quyển (Biosphere)**. Nắm vững nguyên lý gốc theo 6 chương dưới đây giúp xử lý chính xác cả đề trắc nghiệm LMS lẫn đề thi cuối kỳ.',
  chapters: [
    /* ======================================================================
       CHƯƠNG 1 — Khớp Quiz 1 (130 câu)
       ====================================================================== */
    {
      id: 'chapter-1',
      chapterNumber: 1,
      title: 'Chương 1',
      subtitle: 'Quy chế GE1013, Khoáng vật, Cấu tạo Trái Đất & Kiến tạo mảng',
      sourceNote:
        'Nguồn bài giảng: Chương 1 (Giới thiệu KHTĐ), Chương 2A (Khoáng vật), Chương 2B (Cấu tạo Trái Đất) & Chương 6 (Kiến tạo mảng).',
      quizSummary: 'Khớp trọn bộ 130 câu Trắc nghiệm & Đúng/Sai Chương 1',
      sections: [
        {
          id: 'ch1-sec-1',
          roman: 'I',
          title: 'Quy chế đánh giá học phần GE1013',
          blocks: [
            {
              type: 'paragraph',
              text: 'Học phần **Khoa học Trái Đất** có mã môn học chính thức là **GE1013** (Trường ĐH Bách khoa – ĐHQG-HCM), gồm tối đa **3 chuẩn đầu ra** (**L.O.1, L.O.2, L.O.3**). Môn học **không tổ chức thi Giữa kỳ tập trung** — cột điểm **Quá trình** thay thế cho điểm Kiểm tra Giữa kỳ.'
            },
            {
              type: 'table',
              caption: 'Cơ cấu 4 cột điểm đánh giá học phần GE1013 (Tỷ trọng 20 – 20 – 30 – 30)',
              headers: ['Thành phần điểm', 'Tỷ trọng', 'Quy định chi tiết cần nhớ khi làm Quiz 1'],
              rows: [
                [
                  '**Quá trình** (thay Giữa kỳ)',
                  '**20%**',
                  'Riêng cụm **6 bài Trắc nghiệm + 5 Đề thi thử trên LMS** chiếm **10% tổng điểm** cả môn; phần còn lại là bài tập lớp, thuyết trình và E-learning hàng tuần.'
                ],
                [
                  '**Thí nghiệm** (Bắt buộc / Điểm liệt)',
                  '**20%**',
                  'Học đủ **3 buổi** (tuần 5, 6, 7); **buổi 3 bắt buộc học đúng lớp đã đăng ký**. Điểm danh bằng cách **từng SV ký tên** sau mỗi buổi. Bài tập **vẽ Mặt cắt địa hình** nộp **online qua form trên LMS**.'
                ],
                [
                  '**Thực địa & Bảo tàng**',
                  '**30%**',
                  'Thực tập nhận thức ngoài trường kết hợp tham quan **Bảo tàng Địa chất** và Bài tập lớn nhóm.'
                ],
                [
                  '**Thi cuối kỳ**',
                  '**30%**',
                  'Thi trắc nghiệm tổng hợp toàn bộ kiến thức các chương của học phần.'
                ]
              ]
            }
          ]
        },
        {
          id: 'ch1-sec-2',
          roman: 'II',
          title: 'Lịch sử tư duy địa chất & Nguồn gốc Hệ Mặt Trời',
          blocks: [
            {
              type: 'subheading',
              text: '1. Ba cột mốc nhận thức lớn của Địa chất học'
            },
            {
              type: 'bullets',
              items: [
                '**Thuyết Tai biến (Catastrophism — James Ussher, TK XVII–XVIII):** Cho rằng cảnh quan Trái Đất hình thành đột ngột qua các đại thảm họa ngắn ngủi và Trái Đất chỉ vài nghìn năm tuổi.',
                '**Thuyết Đồng biến / Hiện tại luận (Uniformitarianism — James Hutton, cuối TK XVIII):** Khai sinh địa chất học hiện đại với mệnh đề kinh điển **"Hiện tại là chìa khóa của quá khứ"** — các quá trình tự nhiên hôm nay chính là động lực kiến tạo Trái Đất suốt hàng tỷ năm qua.',
                '**Thuyết Kiến tạo mảng (Plate Tectonics — TK XX):** Hoàn thiện bức tranh động lực học toàn cầu về sự dịch chuyển của lớp vỏ Trái Đất.'
              ]
            },
            {
              type: 'subheading',
              text: '2. Nguồn gốc Hệ Mặt Trời (~4,6 tỷ năm) & Mặt Trăng'
            },
            {
              type: 'bullets',
              items: [
                '**Thuyết Tinh vân (Nebular Hypothesis):** Đám mây bụi khí quay tròn và co rút dưới tác dụng trọng lực tạo Mặt Trời nguyên thủy ở tâm và các hành tinh nguyên thủy (**planetesimals**) ở đĩa xung quanh.',
                '**Thuyết Va chạm lớn (Giant Impact Hypothesis):** Mặt Trăng hình thành khi một thiên thể cỡ Sao Hỏa va chạm lệch tâm với Trái Đất nguyên thủy.'
              ]
            },
            {
              type: 'table',
              caption: '5 Giả thuyết kinh điển về nguồn gốc Hệ Mặt Trời (Ôn tập cuối Chương 1)',
              headers: ['Tác giả', 'Nội dung cốt lõi của giả thuyết'],
              rows: [
                ['**Buffon**', 'Sao chổi va chạm với Mặt Trời kéo văng vật chất tạo nên các hành tinh.'],
                ['**Immanuel Kant**', 'Hình thành từ đám **tinh vân lạnh** bụi khí ban đầu tụ đặc dần dưới tác dụng hấp dẫn.'],
                ['**James Jeans**', 'Hiệu ứng **thủy triều** do một ngôi sao khác đi ngang qua gần Mặt Trời kéo dải vật chất ra.'],
                ['**Pierre-Simon Laplace**', 'Đám **tinh vân nóng quay nhanh**, co rút và văng ra các vành khí kết tụ thành hành tinh.'],
                ['**Otto Schmidt**', 'Mặt Trời di chuyển qua không gian và **bắt giữ đám mây bụi khí liên sao** xung quanh mình.']
              ]
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Hệ quả nếu chu kỳ tự quay ngày đêm của Trái Đất rút còn 12 giờ',
              items: [
                'Vận tốc góc tăng **gấp đôi** hiện tại → **Lực Coriolis tăng mạnh**, Trái Đất **dẹt hai cực mạnh hơn** và **biên độ nhiệt ngày – đêm bị rút ngắn**.'
              ]
            }
          ]
        },
        {
          id: 'ch1-sec-3',
          roman: 'III',
          title: 'Cấu tạo bên trong Trái Đất',
          blocks: [
            {
              type: 'callout',
              variant: 'warning',
              title: 'Bẫy nhận thức: Con người CHƯA khoan tới tâm Trái Đất',
              items: [
                'Bán kính Trái Đất dài **6.371 km**, nhưng giếng khoan sâu nhất thế giới (**giếng Kola**) chỉ đạt **~12,2 km**.',
                'Cấu trúc bên trong được nghiên cứu gián tiếp qua **4 nguồn dữ liệu**: thành phần hóa học, tính chất vật lý, sự truyền **sóng địa chấn** và thành phần **thiên thạch Sắt – Niken**.'
              ]
            },
            {
              type: 'subheading',
              text: '1. Phân chia theo Thành phần Hóa học (3 lớp từ ngoài vào trong)'
            },
            {
              type: 'table',
              caption: '3 Lớp cấu trúc theo thành phần hóa học: Vỏ → Mantle → Nhân',
              headers: ['Lớp (từ ngoài vào trong)', 'Thể tích & Độ sâu', 'Thành phần & Đặc điểm trọng tâm'],
              rows: [
                [
                  '**Vỏ Trái Đất (Crust)**',
                  '~**1%** thể tích',
                  '**Cứng và giòn**. Ngăn cách với Mantle bởi **mặt Moho (Mohorovičić)**.\n• **Vỏ lục địa:** dày **20–60 km**, tầng trên giàu **Granite** sáng màu, tầng dưới là **Gabbro**.\n• **Vỏ đại dương:** dày **8–10 km**, đá **Bazan** tối màu → **mỏng hơn và nặng hơn** vỏ lục địa.'
                ],
                [
                  '**Lớp Phủ / Manti (Mantle)**',
                  '~**84%** thể tích (đến **2.900 km**)',
                  'Giàu silicat Fe–Mg (**Olivine, Pyroxene, Garnet**). Thứ tự ngoài → trong: **Mantle trên → Mantle chuyển tiếp → Mantle dưới**. **Magma hình thành chủ yếu ở Mantle trên và phần dưới vỏ Trái Đất** (tuyệt đối không từ Nhân).'
                ],
                [
                  '**Nhân (Core)**',
                  '~**15%** thể tích (**2.900–6.371 km**)',
                  'Cấu tạo từ hợp kim **Sắt (Fe) và Niken (Ni)** có tỷ trọng rất cao.'
                ]
              ]
            },
            {
              type: 'subheading',
              text: '2. Phân chia theo Tính chất Cơ học / Vật lý (5 đới)'
            },
            {
              type: 'paragraph',
              text: 'Các lớp của Trái Đất được phân loại chủ yếu dựa trên **tính chất cơ học**, còn riêng các đới của **Mantle** được phân loại theo **độ nhớt và tính lưu động**:'
            },
            {
              type: 'table',
              caption: '5 Đới cấu trúc theo tính chất cơ học từ ngoài vào trong',
              headers: ['Đới cơ học', 'Độ sâu', 'Trạng thái & Vai trò địa chất'],
              rows: [
                ['**Thạch quyển (Lithosphere)**', '**0 – ~100 km**', 'Gồm **Vỏ cứng + phần trên cùng của Mantle trên** → chính là các **mảng kiến tạo** dày trung bình ~100 km.'],
                ['**Quyển mềm (Asthenosphere)**', '**~100 – 350/660 km**', '**Dẻo quánh**, nóng chảy từng phần; nơi diễn ra **dòng đối lưu nhiệt** kéo mảng kiến tạo trôi dạt.'],
                ['**Mantle dưới (Mesosphere)**', 'Đến **2.900 km**', 'Trạng thái **rắn** do áp suất cực lớn.'],
                ['**Nhân ngoài (Outer Core)**', '**2.900 – 5.155 km**', 'Trạng thái **lỏng** vì nhiệt độ rất cao; **sóng ngang S không truyền qua được** (**Vₛ = 0**).'],
                ['**Nhân trong (Inner Core)**', '**5.155 – 6.371 km**', 'Có **nhiệt độ cao nhất Trái Đất** (~5.000–6.000°C), nhưng vẫn ở trạng thái **rắn** nhờ áp suất nén khổng lồ.']
              ]
            }
          ]
        },
        {
          id: 'ch1-sec-4',
          roman: 'IV',
          title: 'Động lực học Kiến tạo mảng',
          blocks: [
            {
              type: 'subheading',
              text: '1. Ba trụ cột hình thành Học thuyết Kiến tạo mảng'
            },
            {
              type: 'bullets',
              items: [
                '**Thuyết Trôi dạt lục địa (Alfred Wegener, 1912):** Siêu lục địa **Pangaea** bắt đầu tách vỡ cách đây **~250 triệu năm** (nói 500 triệu năm do thiên thạch là Sai). Dựa trên **4 bằng chứng**: (1) khớp nối đường bờ Nam Mỹ – Châu Phi; (2) hóa thạch giống nhau qua đại dương (*Mesosaurus, Glossopteris, Lystrosaurus, Cynognathus*); (3) sự liên tục của vành đai núi cổ (*Appalachians* – *Caledonides*); (4) dấu vết cổ khí hậu băng hà. *Hạn chế:* chưa giải thích được lực đẩy lục địa.',
                '**Dữ liệu Địa chấn toàn cầu:** Xác định ranh giới mảng (lưu ý: **không thể chỉ dựa vào dữ liệu địa chấn** để xác định hoàn toàn vận tốc dịch chuyển mảng).',
                '**Thuyết Tách giãn đáy đại dương (Harry Hess, 1962 — dựa trên đối lưu manti của Arthur Holmes, 1929):** Quyển mềm phình lên và giãn nở nhiệt tạo **sống núi giữa đại dương**. Magma bazan tạo vỏ mới liên tục nên **đáy biển trẻ nhất nằm tại các sống núi giữa đại dương** và già dần về rìa (tối đa ~200 triệu năm).'
              ]
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Số liệu mảng kiến tạo bắt buộc thuộc lòng',
              items: [
                'Trái Đất có **7 mảng kiến tạo chính**: Thái Bình Dương, Bắc Mỹ, Nam Mỹ, Châu Phi, Á–Âu, Ấn–Úc và Nam Cực.',
                '**Mảng Thái Bình Dương** có **diện tích lớn nhất** (mọi câu nói chỉ có 3 mảng, 5 mảng hay Mảng Nam Cực lớn nhất đều **SAI**).',
                'Các mảng di chuyển **rất chậm nhưng liên tục**, tốc độ **2–5 cm/năm** dưới động lực chính là **sự đối lưu vật chất trong lớp manti**.'
              ]
            },
            {
              type: 'subheading',
              text: '2. So sánh 3 kiểu Ranh giới mảng & Điểm nóng (Hot spot)'
            },
            {
              type: 'table',
              caption: 'Phân loại 3 kiểu ranh giới mảng và hoạt động núi lửa nội mảng',
              headers: ['Kiểu tương tác', 'Cơ chế chuyển động', 'Địa hình & Ví dụ kinh điển'],
              rows: [
                [
                  '**Ranh giới Phân kỳ (Divergent)**',
                  'Hai mảng **tách xa nhau**, magma dâng lên tạo vỏ mới.',
                  '**Sống núi giữa Đại Tây Dương** (**Đại Tây Dương đang mở rộng**, **Thái Bình Dương thu hẹp**), đới tách giãn Đông Phi, Biển Đỏ.'
                ],
                [
                  '**Ranh giới Hội tụ (Convergent)**',
                  'Hai mảng **va đẩy / hút chìm** vào nhau. Gồm **3 kiểu**: Đại dương–Đại dương, Đại dương–Lục địa, Lục địa–Lục địa.',
                  '• *ĐD–ĐD:* mảng già/nặng chìm xuống tạo **Rãnh Mariana** & **cung đảo núi lửa** (Nhật Bản, Ryukyu).\n• *ĐD–LĐ:* dãy núi lửa **Andes**.\n• *LĐ–LĐ:* mảng Ấn Độ va chạm Á–Âu tạo **Himalaya & Đỉnh Everest** (không phải do phun trào núi lửa).'
                ],
                [
                  '**Ranh giới Trượt bằng (Transform)**',
                  'Hai mảng **trượt ngang qua nhau** dọc đứt gãy chuyển dạng; **không tạo mới hay phá hủy thạch quyển**.',
                  'Đứt gãy **San Andreas**. Đặc trưng là **động đất có tâm chấn nằm nông**.'
                ],
                [
                  '**Điểm nóng (Hot spot — Nội mảng)**',
                  'Vùng núi lửa **không phụ thuộc ranh giới mảng**, nuôi dưỡng bởi cột manti nóng bất thường bên dưới.',
                  '**Quần đảo Hawaii** nằm giữa Mảng Thái Bình Dương.'
                ]
              ]
            }
          ]
        },
        {
          id: 'ch1-sec-5',
          roman: 'V',
          title: 'Khoáng vật học & Giải mã bẫy Thang độ cứng Mohs',
          blocks: [
            {
              type: 'subheading',
              text: '1. Năm tiêu chí bắt buộc của Khoáng vật & Hiện tượng Đa hình'
            },
            {
              type: 'bullets',
              items: [
                '**5 tiêu chí đồng thời:** (1) **Chất rắn kết tinh** (ngoại lệ duy nhất: **Opal / Opan** có cấu trúc **vô định hình**); (2) **Nguồn gốc tự nhiên** (tinh thể phòng thí nghiệm không phải khoáng vật); (3) **Chất vô cơ**; (4) **Thành phần hóa học xác định**; (5) **Tính chất hóa lý nhất định**.',
                '**Phân biệt nhanh:** **Thạch anh, Thạch cao, Than chì, Canxit** là khoáng vật. **Than đá, Dầu thô, Hổ phách, Hóa thạch** KHÔNG phải khoáng vật (nguồn gốc hữu cơ/không kết tinh).',
                '**Khoáng vật tạo đá phổ biến:** **Orthoclase, Thạch anh, Calcite và Olivine**.',
                '**Hiện tượng Đa hình (cùng công thức hóa học, khác cấu trúc tinh thể):**\n  • **Kim cương & Than chì (Graphite):** Cùng nguyên tố **Carbon (C)**. Kim cương liên kết tứ diện 3 chiều cực bền → cứng nhất tự nhiên (Mohs = 10, dùng làm trang sức & mũi khoan/dao cắt); Than chì xếp từng lớp phẳng liên kết yếu → mềm, dễ trượt trên giấy.\n  • **Calcite & Aragonite:** Cùng công thức **CaCO₃** nhưng khác cấu trúc tinh thể (hệ ba phương vs hệ thoi).\n  • *Phân biệt:* **Canxit (CaCO₃)** và **Dolomit (CaMg(CO₃)₂)** khác nhau do **cấu trúc / thành phần hóa học** (có thêm ion Mg²⁺).'
              ]
            },
            {
              type: 'subheading',
              text: '2. Tính chất vật lý nhận diện Khoáng vật ngoài thực địa'
            },
            {
              type: 'table',
              caption: 'Các tính chất vật lý chuẩn đoán khoáng vật (Quiz 1)',
              headers: ['Thuộc tính', 'Bản chất & Độ tin cậy', 'Ví dụ điển hình cần nhớ'],
              rows: [
                [
                  '**Màu sắc**',
                  '**Kém tin cậy** vì dễ biến đổi bởi **tạp chất** và phản ứng **oxy hóa** khi tiếp xúc không khí.',
                  'Thạch anh & **Amethyst** (tím) đều là SiO₂ (khác do tạp chất Fe³⁺); **Ruby** (đỏ, Cr) & **Sapphire** (xanh, Fe/Ti) đều là **Corundum (Al₂O₃)**. *(Lưu ý: Topaz Al₂SiO₄(F,OH)₂ khác hẳn Thạch anh SiO₂, không phải khác do tuổi)*.'
                ],
                [
                  '**Màu vết vạch (Streak)**',
                  '**Rất đáng tin cậy** — màu bột khoáng vật khi vạch lên **mảnh sứ trắng (~6,5)**, phản ánh trung thực thành phần hóa học.',
                  'Calcite vạch **trắng**; Pyrite vạch **đen**; Hematite vạch **đỏ nâu**.'
                ],
                [
                  '**Cát khai (Cleavage)**',
                  'Khả năng vỡ theo **các mặt phẳng xác định** phụ thuộc vào **cấu trúc mạng tinh thể** (mặt liên kết yếu).',
                  '• **1 phương:** **Mica** (dễ tách tấm mỏng).\n• **2 phương:** Feldspar, Pyroxene/Amphibole.\n• **3 phương hoàn toàn:** **Canxit (Calcite)** (hộp thoi lệch), **Halite** (lập phương).\n• **4 phương:** Fluorite.\n• **Không cát khai:** **Thạch anh** (vết vỡ vỏ sò).'
                ],
                [
                  '**Phản ứng HCl loãng**',
                  'Kiểm tra nhanh nhóm khoáng vật cacbonat.',
                  '**Calcite (CaCO₃)** sủi bọt khí **CO₂** mạnh, có tính lưỡng chiết quang học, là thành phần chính của **Đá vôi** làm xi măng.\n*Bẫy:* **Halite (NaCl)** có độ cứng **~2,5**, vị mặn và **không sủi bọt** với HCl.'
                ]
              ]
            },
            {
              type: 'subheading',
              text: '3. Thang độ cứng Friedrich Mohs (1812)'
            },
            {
              type: 'table',
              caption: '10 khoáng vật chuẩn thang độ cứng tương đối Mohs & vật chuẩn thực địa',
              headers: ['Bậc Mohs', 'Khoáng vật chuẩn', 'Mốc so sánh & Ứng dụng cắt gọt'],
              rows: [
                ['**1**', '**Talc**', 'Mềm nhất tự nhiên (tiêu chuẩn bậc 1).'],
                ['**2**', '**Thạch cao (Gypsum)**', 'Móng tay (**~2,5**) vạch trầy được.'],
                ['**3**', '**Canxit (Calcite)**', 'Đồng xu đồng (**~3,5**) vạch trầy được.'],
                ['**4**', '**Fluorit**', 'Đinh sắt (**~4,5**) vạch trầy được.'],
                ['**5**', '**Apatit**', 'Mềm hơn kính thủy tinh (**~5,5**).'],
                ['**6**', '**Orthoclase**', 'Mảnh sứ trắng không tráng men (**~6,5**).'],
                ['**7**', '**Thạch anh (Quartz — SiO₂)**', 'Cứng hơn kính thủy tinh (**5,5**) → cắt được kính.'],
                ['**8**', '**Topaz**', 'Đá quý cứng hơn kính → **cắt được kính thủy tinh**.'],
                ['**9**', '**Corundum (Al₂O₃)**', 'Ruby, Sapphire → **cắt được kính thủy tinh**.'],
                ['**10**', '**Kim cương (Diamond)**', 'Cứng nhất trong các khoáng vật tự nhiên → mũi khoan, dao cắt công nghiệp.']
              ]
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'QUY TẮC VÀNG giải mọi câu bẫy Thang Mohs (Quiz 1 Câu 1, 8, 11, 51, 75, 97)',
              items: [
                'Thang Mohs (1–10) là **thang thứ bậc tương đối** (khoáng vật nào vạch trầy được khoáng vật kia thì cứng hơn), **KHÔNG PHẢI thang tỷ lệ tuyến tính**.',
                'MỌI phát biểu có cụm **"Theo thang Mohs, khoáng vật A cứng gấp N lần khoáng vật B"** đều là **SAI** — kể cả câu *"Kim cương cứng gấp 10 lần Talc"*!',
                'Dụng cụ cắt gọt phải **cứng hơn đối tượng cần cắt**; cắt kính thủy tinh (5,5) dùng **Topaz (8), Corundum (9), Kim cương (10)**.'
              ]
            }
          ]
        }
      ]
    },

    /* ======================================================================
       CHƯƠNG 2 — Khớp Quiz 2 (100 câu)
       ====================================================================== */
    {
      id: 'chapter-2',
      chapterNumber: 2,
      title: 'Chương 2',
      subtitle: 'Động đất, Sóng thần, Phong hóa & Đá Magma',
      sourceNote:
        'Nguồn bài giảng: Động đất (Blended Learning Tuần 1), Phong hóa, Đá Magma & Magma – Núi lửa.',
      quizSummary: 'Khớp trọn bộ 100 câu Trắc nghiệm & Đúng/Sai Chương 2',
      sections: [
        {
          id: 'ch2-sec-1',
          roman: 'I',
          title: 'Động đất (Earthquakes) & Sóng địa chấn',
          blocks: [
            {
              type: 'bullets',
              items: [
                '**Định nghĩa:** Động đất là sự rung lắc của **vỏ Trái Đất** do sự giải phóng đột ngột năng lượng ứng suất tích tụ lâu ngày dọc theo **các đứt gãy giữa các mảng kiến tạo** *(tuyệt đối KHÔNG xảy ra nứt vỡ trong Nhân Trái Đất)*.',
                '**Phân bố toàn cầu:** **80%** tập trung dọc **vành đai ranh giới Mảng Thái Bình Dương**, **15%** tại đai Địa Trung Hải – Himalaya và **5%** ở các đới khác.',
                '**Thiết bị ghi nhận:** Sóng địa chấn được ghi vào **Địa chấn đồ (Seismogram)**.',
                '**Hậu quả chính:** Rung chuyển mặt đất, nứt đất, **cát chảy / hóa lỏng (liquefaction)**, **hỏa hoạn** (chiếm tới 90% thiệt hại ở đô thị), trượt lở đất và **sóng thần** (nếu xảy ra dưới biển).'
              ]
            },
            {
              type: 'table',
              caption: 'So sánh 3 nhóm Sóng địa chấn chính',
              headers: ['Loại sóng', 'Vận tốc & Kiểu dao động', 'Môi trường truyền & Đặc điểm'],
              rows: [
                [
                  '**Sóng P (Sơ cấp / Primary)**',
                  '**6,0 – 8,0 km/s** • **Sóng dọc** (nén – giãn song song hướng truyền)',
                  '**Nhanh nhất** (đến trạm đo đầu tiên). Truyền qua **Rắn, Lỏng, Khí**. Công thức: **Vₚ = √((K + 4μ/3) / ρ)**.'
                ],
                [
                  '**Sóng S (Thứ cấp / Secondary)**',
                  '**3,5 – 5,0 km/s** • **Sóng ngang** (vuông góc hướng truyền)',
                  'Đến sau sóng P. **Chỉ truyền qua chất rắn** (trong chất lỏng μ = 0 nên **Vₛ = 0**, bị chặn hoàn toàn ở Nhân ngoài lỏng). Công thức: **Vₛ = √(μ / ρ)**.'
                ],
                [
                  '**Sóng Mặt (Love & Rayleigh)**',
                  '**~2,0 – 3,5 km/s** • Lan truyền dọc bề mặt',
                  '**Sóng Love** gây chuyển động **theo phương nằm ngang**. Biên độ lớn nhất, **gây tàn phá mạnh nhất**.'
                ]
              ]
            },
            {
              type: 'table',
              caption: 'Phân biệt Cường độ (Intensity) vs Độ lớn (Magnitude)',
              headers: ['Tiêu chí', 'Cường độ chấn động (Intensity)', 'Độ lớn động đất (Magnitude)'],
              rows: [
                ['**Thang đo**', '**Thang Mercalli hiệu chỉnh (I – XII)**', '**Thang độ Richter (log₁₀)** — do **Charles Richter** giới thiệu năm **1935**.'],
                ['**Ý nghĩa đo**', 'Mức độ rung lắc tại **một địa điểm cụ thể**, dựa trên cảm nhận con người và **mức độ thiệt hại công trình**.', 'Tổng **năng lượng giải phóng** tại tâm chấn. Tăng **1 độ Richter** → biên độ sóng tăng **10 lần**, năng lượng tăng **~31,6 – 32 lần**.']
              ]
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Cảnh báo lỗi Key LMS: Quiz 2 Câu 6 vs Câu 36',
              items: [
                'Về mặt khoa học chuẩn xác (và đáp án đúng ở **Câu 36**), **Sóng S** là **Sóng thứ cấp** (sóng ngang). *(Lưu ý: Câu phát biểu "Sóng P và S đều là sóng dọc" hay "đều là sóng ngang" đều SAI)*.',
                'Riêng ở **Câu 6** đề Quiz 2 trên LMS từng xảy ra lỗi chấm nhầm phương án "Sóng thứ cấp" là sai nên file gốc ghi chú đánh dấu tạm **A. Sóng sơ cấp** — cần chú ý ngữ cảnh khi làm lại trên LMS.'
              ]
            }
          ]
        },
        {
          id: 'ch2-sec-2',
          roman: 'II',
          title: 'Sóng thần (Tsunami) & Biện pháp giảm thiểu',
          blocks: [
            {
              type: 'bullets',
              items: [
                '**Nguyên nhân:** Phát sinh chủ yếu do **động đất hoặc núi lửa phun trào dưới đáy biển** làm dịch chuyển đột ngột khối nước khổng lồ (khác hẳn sóng biển thường do gió hay thủy triều).',
                '**Ở vùng nước sâu:** Di chuyển cực nhanh, đạt **600 – 800 km/h** (ngang máy bay phản lực).',
                '**Khi tiến vào vùng nước nông gần bờ:** **Giảm tốc độ** nhưng **chiều cao tăng vọt** (có thể vượt **30 m**), gây thiệt hại nặng nề nhất cho **các khu vực gần bờ biển**.',
                '**Dấu hiệu cảnh báo khẩn cấp:** Khi phần **bụng sóng (trough)** đến bờ trước tiên, **mực nước biển rút ra xa hơn bình thường** — cần lập tức sơ tán lên vùng cao.',
                '**Phòng chống hiệu quả:** Tường chắn sóng và cổng ngăn lũ có thể giảm nhẹ một phần nhưng **không thể chặn hoàn toàn sóng thần**. Theo các nhà khoa học, biện pháp tốt nhất là **đưa ra cảnh báo sớm và tổ chức hệ thống truyền thông toàn cầu**.'
              ]
            }
          ]
        },
        {
          id: 'ch2-sec-3',
          roman: 'III',
          title: 'Quá trình Phong hóa (Weathering) & Lớp vỏ phong hóa',
          blocks: [
            {
              type: 'paragraph',
              text: 'Trên bề mặt Trái Đất diễn ra liên tiếp **3 quá trình ngoại sinh**: **Phong hóa (Weathering) – Dịch chuyển khối (Mass Wasting) – Xói mòn (Erosion)**. Phong hóa là quá trình phá vỡ cấu trúc vật lý và biến đổi hóa học của đá **ngay tại chỗ**, mang **2 tính chất cơ bản**: **tính giai đoạn** và **tính phân đới**.'
            },
            {
              type: 'table',
              caption: 'Phân loại 3 nhóm quá trình Phong hóa theo bài giảng GE1013',
              headers: ['Nhóm Phong hóa', 'Cơ chế cốt lõi', 'Ví dụ & Điểm dễ bẫy trong Quiz 2'],
              rows: [
                [
                  '**Phong hóa Cơ học (Vật lý)**',
                  'Làm vỡ vụn đá thành mảnh nhỏ nhưng **không đổi thành phần hóa học**.',
                  'Gồm 4 cơ chế trong slide:\n1. **Đóng băng nước** trong khe nứt (thể tích tăng ~9%).\n2. **Bóc vỏ hóa tròn / Tróc mảng (Exfoliation)** do dỡ tải áp suất.\n3. **Giãn nở nhiệt**.\n4. **Sự kết tinh của tinh thể muối (Crystal growth)**.'
                ],
                [
                  '**Phong hóa Hóa học**',
                  'Biến đổi thành phần hóa học & tạo khoáng vật mới qua đúng **3 quá trình chính**: **Hòa tan – Oxi hóa – Thủy phân**.',
                  '• **Hòa tan:** Nước mưa/nước ngầm + **CO₂ → H₂CO₃** hòa tan đá vôi tạo **hang Karst**.\n• **Oxi hóa & Thấm lọc:** Tạo quặng sắt, **Laterit**. Riêng **Laterit tại điểm lộ Chùa Hội Sơn (TP. Thủ Đức)** hình thành do **sự thấm lọc của nước dưới đất**.'
                ],
                [
                  '**Phong hóa Sinh học – Hóa học**',
                  'Sinh vật trực tiếp tác động cơ học (rễ cây) và hóa học lên đá.',
                  '**Vi khuẩn và thực vật tiết axit hữu cơ** để phá hủy, hòa tan đá.'
                ]
              ]
            },
            {
              type: 'callout',
              variant: 'formula',
              title: '3 Yếu tố điều khiển Phong hóa, Lớp vỏ phong hóa & Thổ nhưỡng',
              items: [
                '**3 yếu tố chính chi phối:** **Khí hậu** + **Kiến trúc/thành phần đá** + **Thời gian** *(không phải chỉ riêng khí hậu, và tốc độ phong hóa khác nhau ở từng loại đá)*.',
                '**Quy luật khí hậu & thời gian:** Đi từ khí hậu khô lạnh → **nóng ẩm mưa nhiều (nhiệt độ cao & nhiều nước)** thì cả **mức độ và sản phẩm phong hóa đều tăng dần**. Thời gian càng lâu, vật chất càng bị bào mòn sâu để tạo khoáng vật mới.',
                '**Lớp vỏ phong hóa:** Lớp mỏng ngoài cùng của **vỏ lục địa** chứa sản phẩm phong hóa tại chỗ; bề dày **không đồng đều** (có thể dày tới **~100 m** ở vùng nhiệt đới qua 4 giai đoạn đến **Alit** tạo Bauxite, hoặc bằng 0 ở vùng cực/sườn dốc).',
                '**Phẫu diện đất chuẩn:** **O → A → E (rửa trôi) → B (tích tụ) → C**. Phương trình mất đất **RUSLE**: **A = L · S · R · K · C · P**.'
              ]
            },
            {
              type: 'callout',
              variant: 'warning',
              title: '3 Bẫy cần đặc biệt chú ý ở phần Phong hóa (Quiz 2)',
              items: [
                '**Bóc vỏ hóa tròn (Câu 46, 92)** và **Sự kết tinh tinh thể (Câu 57, 93):** Slide bộ môn xếp **cả hai vào Phong hóa Cơ học**!',
                '**3 quá trình bề mặt (Câu 53 vs Câu 62):** *"Phong hóa – Dịch chuyển khối – Xói mòn"* là **ĐÚNG** theo slide trang 3 (Câu 53 file Word cũ từng tô nhầm sang Sai).',
                '**3 quá trình Phong hóa hóa học:** Phải là **Hòa tan – Oxi hóa – Thủy phân** (mọi câu ghi *Khử – Trung hòa – Oxi hóa* đều **SAI**). Câu 52 *"Oxi không tham gia vào tất cả quá trình phong hóa"* bị chấm **SAI**.'
              ]
            }
          ]
        },
        {
          id: 'ch2-sec-4',
          roman: 'IV',
          title: 'Đá Magma, Chuỗi phản ứng Bowen & Hoạt động Núi lửa',
          blocks: [
            {
              type: 'subheading',
              text: '1. Độ nhớt của Magma & Cơ chế Phun trào – Phun nổ'
            },
            {
              type: 'bullets',
              items: [
                '**Magma** là dung thể silicat nóng chảy chứa tinh thể và khí hòa tan (**H₂O, CO₂, SO₂**) ở dưới sâu; trào ra mặt đất thoát khí gọi là **dung nham (lava)**; đông nguội tạo thành **Đá magma**.',
                '**Quy luật Độ nhớt (phụ thuộc SiO₂, Nhiệt độ và Khí — KHÔNG liên quan đến tính khử của Mg–Fe):**\n  • **Hàm lượng SiO₂ càng cao** → **độ nhớt càng cao** và đá càng **sáng màu**.\n  • **Nhiệt độ magma càng thấp** → nguyên tử/phân tử chuyển động chậm hơn → **độ nhớt càng cao**.\n  • **Áp suất giảm** khi magma dâng gần mặt đất → khí hòa tan thoát ra giãn nở đột ngột gây **phun nổ dữ dội** *(nói do áp suất biến thiên co giãn liên tục là SAI)*.',
                '**Kiểu phun & Dạng núi lửa:** Magma **mafic ít khí, độ nhớt thấp** → **phun trào êm đềm**, tạo **núi lửa hình khiên** thoải (*Mauna Loa*). Magma **trung tính đến felsic độ nhớt cao, nhiều khí** → **phun nổ dữ dội**, tạo **núi lửa hình nón / kết tầng**.'
              ]
            },
            {
              type: 'subheading',
              text: '2. Bốn loại Kiến trúc Đá Magma (theo tốc độ đông nguội)'
            },
            {
              type: 'table',
              caption: 'Phân biệt Kiến trúc đá Magma xâm nhập & phun trào',
              headers: ['Kiến trúc', 'Cơ chế đông nguội', 'Đặc điểm nhận biết & Đá đại diện'],
              rows: [
                ['**Hiển tinh (Phaneritic)**', 'Đá magma **xâm nhập**, đông nguội **rất chậm** sâu trong lòng đất.', 'Tinh thể phát triển lớn, **nhìn thấy rõ bằng mắt thường** (*Granite, Diorite, Gabbro*).'],
                ['**Vi tinh (Aphanitic) & Thủy tinh (Glassy)**', 'Đá magma **phun trào**, đông nguội **nhanh đến cực nhanh** trên bề mặt.', 'Tinh thể siêu mịn hoặc không kịp kết tinh (*Bazan, Andesite, Rhyolite, Obsidian, Pumice*). *Lưu ý: Thủy tinh KHÔNG phải do chứa nhiều nước.*'],
                ['**Nổi ban / Ban tinh (Porphyritic)**', 'Đông nguội qua **2 giai đoạn** (chậm dưới sâu → nhanh khi trồi lên).', 'Các tinh thể lớn (ban tinh) **bị "nhúng" trong ma trận tinh thể nhỏ hơn**.'],
                ['**Mảnh vỡ (Pyroclastic)**', 'Tro, bụi và mảnh vụn sau vụ phun nổ núi lửa gắn kết lại.', 'Đá **Tuff**. Hoàn toàn **khác bản chất** với kiến trúc nổi ban.']
              ]
            },
            {
              type: 'subheading',
              text: '3. Phân loại Đá Magma theo SiO₂ & Chuỗi phản ứng Bowen'
            },
            {
              type: 'table',
              caption: 'Bảng phân loại các nhóm Đá Magma trọng tâm (Quiz 1 & Quiz 2)',
              headers: ['Nhóm Magma', 'SiO₂ & Nhiệt độ', 'Đặc trưng & Nguồn gốc', 'Đá Xâm nhập / Phun trào'],
              rows: [
                [
                  '**Siêu Mafic & Mafic (Bazơ)**',
                  'SiO₂ **< 45%** (siêu mafic) & **45–52%** (mafic) • **1000 – 1200°C**',
                  'Độ nhớt **thấp**, tối màu, giàu Fe–Mg (**Olivine, Pyroxene**).',
                  '*Xâm nhập:* Peridotite (manti), Gabbro.\n*Phun trào:* **Bazan** (đáy đại dương, chứa **Olivine**).'
                ],
                [
                  '**Trung tính (Intermediate)**',
                  'SiO₂ **52 – 63%** • **800 – 1000°C**',
                  'Độ nhớt trung bình – cao, giàu Plagioclase & Amphibole.',
                  '*Xâm nhập:* Diorite.\n*Phun trào:* **Andesite** (phun trào, trung tính).'
                ],
                [
                  '**Felsic (Acid)**',
                  'SiO₂ **> 63–65%** • **650 – 800°C**',
                  'Độ nhớt **rất cao**, sáng màu. Magma granite hình thành do nóng chảy vật liệu **bên dưới vỏ lục địa**.',
                  '*Xâm nhập:* **Granite** (gồm **Biotite, Thạch anh, Orthoclase, Plagioclase**).\n*Phun trào:* Rhyolite, Obsidian, Pumice.'
                ]
              ]
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Chuỗi phản ứng Bowen — Trình tự kết tinh khi magma nguội dần',
              items: [
                '**Nhánh không liên tục (giàu Fe–Mg):** **Olivine** kết tinh **đầu tiên** (nhiệt độ cao nhất) → phản ứng với magma tạo **Pyroxene** → **Amphibole** → **Biotite**. *(Bẫy Câu 63: Trong magma felsic nghèo Fe–Mg ở 650–800°C, Olivine KHÔNG kết tinh đầu tiên → SAI)*.',
                '**Nhánh liên tục:** Plagioclase giàu Ca → chuyển dần sang Plagioclase giàu Na.',
                '**Giai đoạn cuối (nhiệt độ thấp nhất):** K-Feldspar (**Orthoclase**) → Muscovite → **Thạch anh (Quartz)** kết tinh **sau cùng**.'
              ]
            }
          ]
        }
      ]
    },

    /* ======================================================================
       CHƯƠNG 3 — Khớp Quiz 3 (120 câu)
       ====================================================================== */
    {
      id: 'chapter-3',
      chapterNumber: 3,
      title: 'Chương 3',
      subtitle: 'Đá Trầm tích, Đá Biến chất & Niên đại Địa chất',
      sourceNote:
        'Nguồn bài giảng: Đá Trầm tích (72 trang), Đá Biến chất (67 trang) & Niên đại Địa chất (50 trang).',
      quizSummary: 'Khớp trọn bộ 120 câu Trắc nghiệm & Đúng/Sai Chương 3',
      sections: [
        {
          id: 'ch3-sec-1',
          roman: 'I',
          title: 'Đá Trầm tích (Sedimentary Rocks)',
          blocks: [
            {
              type: 'callout',
              variant: 'warning',
              title: 'Bẫy tỷ lệ phần trăm kinh điển (Quiz 3 Câu 10, 37, 38)',
              items: [
                'Đá trầm tích chỉ chiếm **~5% thể tích lớp vỏ Trái Đất** *(nói 50% là SAI)*, NHƯNG bao phủ tới **75% diện tích đá trên bề mặt Trái Đất**!'
              ]
            },
            {
              type: 'table',
              caption: 'Phân loại Đá Trầm tích Vụn, Hóa học và Hữu cơ',
              headers: ['Nhóm Đá Trầm tích', 'Cơ chế hình thành & Tiêu chí phân loại', 'Đá đại diện cần nhớ'],
              rows: [
                [
                  '**Đá Trầm tích Vụn (Detrital)**',
                  'Gắn kết các mảnh vụn rắn sau phong hóa và vận chuyển. Phân loại theo **kích thước hạt**.',
                  '• **Hạt thô (> 2 mm):** **Cuội kết** (hạt tròn), **Dăm kết** (hạt góc cạnh).\n• **Cỡ cát (1/16 – 2 mm):** **Cát kết** (chủ yếu là **Thạch anh**).\n• **Hạt mịn:** **Bột kết**, **Đá sét / Đá phiến sét**.'
                ],
                [
                  '**Đá Trầm tích Hóa học**',
                  'Kết tủa hóa học hoặc sinh hóa các ion hòa tan từ dung dịch nước biển/hồ.',
                  '• **Đá vôi (Limestone):** chủ yếu là **Calcite (CaCO₃)**.\n• **Đá bay hơi (Evaporites):** nước biển/hồ bay hơi tạo **đá muối (Halite)**, **thạch cao (Gypsum)**.\n• **Đá Chert:** thành phần chủ yếu là **SiO₂**.'
                ],
                [
                  '**Đá Trầm tích Hữu cơ**',
                  'Tích tụ lượng lớn xác sinh vật trong môi trường yếm khí.',
                  '• **Than đá:** xác thực vật tích tụ trong đầm lầy **thiếu Oxi** *(Câu 22 nói "môi trường giàu Oxi" là SAI)*.'
                ]
              ]
            },
            {
              type: 'subheading',
              text: 'Môi trường lắng đọng, Cấu tạo phân lớp & Hóa đá'
            },
            {
              type: 'bullets',
              items: [
                '**Năng lượng môi trường:** **Môi trường năng lượng cao** (lòng suối chảy nhanh, sóng vỡ bãi biển) lắng đọng **trầm tích hạt thô**; **môi trường năng lượng thấp** (hồ nước yên tĩnh, đầm lầy, biển sâu) lắng đọng **trầm tích hạt mịn**.',
                '**Quy luật vận chuyển càng xa nguồn:** Hạt vụn càng **tròn, nhẵn hơn** và **độ chọn lọc càng TỐT (cao)** *(Câu 17 nói sông gần nguồn chọn lọc tốt hơn biển sâu là SAI)*.',
                '**Đặc điểm cấu tạo cơ bản:** Có **cấu tạo phân lớp (bedding)** mang **tính nhịp** và thường **chứa hóa thạch** bên trong. **Phân lớp xiên** đặc trưng cho trầm tích do **dòng chảy nước và gió**.',
                '**Mặt lớp (Bedding plane):** Đánh dấu sự **kết thúc một giai đoạn lắng đọng cũ** và **bắt đầu giai đoạn lắng đọng mới**.',
                '**Sự xi măng hóa (Cementation):** Sự **kết tủa các hóa chất hòa tan trong nước** (CaCO₃, SiO₂, Fe₂O₃) vào lỗ rỗng để gắn kết các hạt trầm tích thành đá *(khác với sự kết tinh lại ở đá biến chất)*.'
              ]
            }
          ]
        },
        {
          id: 'ch3-sec-2',
          roman: 'II',
          title: 'Đá Biến chất (Metamorphic Rocks)',
          blocks: [
            {
              type: 'paragraph',
              text: '**Biến chất (Metamorphism)** là sự thay đổi đồng thời cả **kiến trúc và tổ hợp khoáng vật** trên đá có trước (từ đá magma, đá trầm tích hoặc chính đá đã biến chất trước đó) ở **trạng thái rắn** (không nóng chảy thành magma), diễn ra phổ biến ở độ sâu **10 – 50 km** (nhiệt độ 200 – 800°C). Hầu hết đá biến chất vẫn giữ **thành phần hóa học tổng thể giống đá gốc**.'
            },
            {
              type: 'subheading',
              text: '1. Năm nhân tố điều khiển quá trình Biến chất'
            },
            {
              type: 'bullets',
              items: [
                '**Nhiệt độ (ĐIỀU KIỆN QUAN TRỌNG NHẤT):** Gia tăng theo chiều sâu nhờ **Gradient địa nhiệt** (~25–30°C/km) và nhiệt magma; thúc đẩy **sự kết tinh lại (recrystallization)** — quá trình phát triển các khoáng chất ổn định mới từ khoáng chất kém ổn định hơn. *(Bẫy Câu 2: nói Áp suất quan trọng nhất là SAI)*.',
                '**Áp suất:** Gồm **áp suất thủy tĩnh – đẳng hướng** và **áp suất định hướng – dị hướng**. Ứng suất định hướng làm quay vòng cơ học, kéo dài và tái kết tinh khoáng vật theo phương ưu tiên **vuông góc với hướng nén**, tạo nên **kiến trúc phân phiến (foliation)**. **Bậc phân phiến phụ thuộc vào độ sâu**.',
                '**Dung dịch (Fluids):** Bao gồm **nước, thành phần dễ bay hơi và các khoáng vật hòa tan**.',
                '**Thời gian:** Thời gian biến chất **càng dài** → tinh thể phát triển càng lớn (**hạt càng thô**, không phải hạt mịn hơn hay không ảnh hưởng).'
              ]
            },
            {
              type: 'subheading',
              text: '2. Ba dạng Biến chất chính & Phân loại theo Kiến trúc'
            },
            {
              type: 'table',
              caption: '3 Dạng biến chất chính & 3 Nhóm kiến trúc đá biến chất',
              headers: ['Phân loại', 'Tên gọi chuẩn', 'Đặc điểm nhận diện & Đá tiêu biểu'],
              rows: [
                ['**Theo môi trường (3 dạng chính)**', '**Biến chất tiếp xúc (Contact)**', 'Xảy ra cục bộ do **nhiệt từ khối magma / đá nóng liền kề** (tạo đá *Hornfels*).'],
                ['**Theo môi trường (3 dạng chính)**', '**Biến chất thủy nhiệt (Hydrothermal)**', 'Biến đổi hóa học do **nước nóng, giàu ion** tuần hoàn (phổ biến tại sống núi phân kỳ).'],
                ['**Theo môi trường (3 dạng chính)**', '**Biến chất khu vực / Nhiệt động (Regional)**', 'Xảy ra trong **lõi vành đai núi và đới hút chìm** dọc **ranh giới mảng hội tụ** — tạo **khối lượng đá biến chất lớn nhất**. *(Nói dọc ranh giới phân kỳ là SAI)*.'],
                ['**Theo kiến trúc (3 nhóm)**', '**Phân phiến (Foliated)**', 'Kiến trúc đặc trưng nhất của đá biến chất (tăng theo cấp): **Đá bảng (Slate) → Phyllite → Đá phiến (Schist) → Đá Gneiss**. *(Hiển tinh là của đá magma, KHÔNG phải đá biến chất)*.'],
                ['**Theo kiến trúc (3 nhóm)**', '**Phân phiến yếu & Không phân phiến**', '**Đá hoa / Cẩm thạch (Marble)** biến chất từ **Đá vôi**; **Quartzite** biến chất từ **Cát kết thạch anh**; **Hornfels**.']
              ]
            }
          ]
        },
        {
          id: 'ch3-sec-3',
          roman: 'III',
          title: 'Niên đại Địa chất & 6 Nguyên lý Địa tầng',
          blocks: [
            {
              type: 'table',
              caption: 'So sánh Niên đại Tương đối vs Niên đại Tuyệt đối',
              headers: ['Tiêu chí', 'Niên đại Tương đối (Relative Dating)', 'Niên đại Tuyệt đối (Absolute Dating)'],
              rows: [
                ['**Mục tiêu**', 'Xác định **thứ tự trước – sau** của các lớp đá và sự kiện địa chất (không cho biết số năm cụ thể).', 'Xác định **tuổi chính xác bằng số năm** cụ thể.'],
                ['**Cơ sở phương pháp**', 'Vị trí các lớp địa tầng, mối quan hệ giữa chúng (xuyên cắt, mảnh bao, bất chỉnh hợp) và **hóa thạch chỉ thị**. Áp dụng cho cả đá trầm tích, magma & biến chất.', 'Đo tỷ lệ **đồng vị phóng xạ (Radioactive Isotopes)** vì chúng **phân rã với tốc độ không đổi theo thời gian**.'],
                ['**Hệ đo tiêu biểu**', '**Thang địa tầng** (phân vị địa tầng) phân loại đá dựa vào **tính chất vật lý của đá**.', '• Đá magma cổ: **Uranium (²³⁸U → ²⁰⁶Pb)**, chu kỳ bán rã **4,5 tỷ năm**.\n• Mẫu hữu cơ trẻ: **Carbon-14 (¹⁴C)**, chu kỳ bán rã **~5.730 năm**.']
              ]
            },
            {
              type: 'table',
              caption: '6 Nguyên lý Địa tầng nền tảng xác định tuổi tương đối',
              headers: ['STT & Nguyên lý', 'Nội dung cốt lõi & Cách áp dụng nhanh'],
              rows: [
                ['**1. Nằm ngang nguyên thủy**', 'Dưới tác dụng của **trọng lực**, các lớp trầm tích ban đầu luôn được lắng đọng theo **chiều ngang**.'],
                ['**2. Tính kế tục địa tầng (Superposition)**', 'Trong dãy lớp trầm tích chưa bị biến dạng lật ngược, **lớp nằm dưới già hơn lớp nằm trên** và **lớp trên cùng là trẻ nhất**.'],
                ['**3. Liên tục bên (Lateral Continuity)**', 'Các lớp trầm tích trải dài liên tục theo phương ngang cho đến khi bị dát mỏng hoặc gặp **ranh giới tự nhiên** (đồi núi, đứt gãy). *(Không dùng tính tuổi tuyệt đối)*.'],
                ['**4. Mối quan hệ xuyên cắt (Cross-cutting)**', 'Một **khe nứt, đứt gãy** hoặc **mạch magma xâm nhập** cắt ngang qua tập đá nào thì **trẻ hơn** các lớp đá bị nó cắt qua.'],
                ['**5. Mảnh bao (Inclusions)**', 'Khi các mảnh vỡ của lớp đá cũ nằm bên trong một lớp đá mới hình thành → **mảnh đá bị bao luôn già hơn** khối đá bao bọc nó.'],
                ['**6. Chỉnh hợp & Gián đoạn địa tầng (Bất chỉnh hợp)**', '• **Chỉnh hợp:** lắng đọng liên tục không gián đoạn/xói mòn.\n• **Bất chỉnh hợp (Unconformity):** thiếu lớp địa tầng do **nâng địa hình, xói mòn hoặc ngừng lắng đọng** (không phải do con người; hóa thạch không phải giả chỉnh hợp). Gồm 3 loại:\n  – **Bất chỉnh hợp góc:** lớp dưới nghiêng/gấp nếp, lớp trên phủ ngang.\n  – **Không chỉnh hợp (Nonconformity):** đá biến chất hoặc magma xâm nhập lộ ra, bị bào mòn rồi trầm tích phủ lên.\n  – **Giả chỉnh hợp (Disconformity):** hai tập trầm tích song song có mặt bào mòn ở giữa.']
              ]
            }
          ]
        },
        {
          id: 'ch3-sec-4',
          roman: 'IV',
          title: 'Hệ thống Thang Thời gian Địa chất',
          blocks: [
            {
              type: 'paragraph',
              text: '**Phân vị thời gian địa chất** phân chia dựa trên các **sự kiện địa chất và biến cố sinh giới lớn** (không phụ thuộc đặc điểm vật lý cục bộ của lớp đá), sắp xếp từ lớn đến nhỏ: **Liên đại (Eon) → Đại (Era, kéo dài vài trăm triệu năm) → Kỷ (Period) → Thế (Epoch) → Kỳ (Age)**.'
            },
            {
              type: 'table',
              caption: 'Sơ đồ Thang Thời gian Địa chất (từ cổ nhất đến hiện tại)',
              headers: ['Thời kỳ / Liên đại (Eon)', 'Đại (Era)', 'Các Kỷ (Period) theo thứ tự Cổ → Trẻ'],
              rows: [
                [
                  '**Thời kỳ Tiền Cambri** (4,6 tỷ – 541 triệu năm)',
                  'Gồm **3 Liên đại**:\n1. **Hỏa thành (Hadean)**\n2. **Thái cổ (Archean)**\n3. **Nguyên sinh (Proterozoic)**',
                  'Riêng **Liên đại Nguyên sinh** chia thành 3 đại: **Cổ nguyên sinh – Trung nguyên sinh – Tân nguyên sinh**.'
                ],
                [
                  '**Liên đại Hiển Sinh (Phanerozoic)** (541 triệu năm – nay)',
                  '**1. Đại Cổ Sinh (Paleozoic)** *(trước Trung Sinh)*',
                  '6 kỷ: **Cambri → Ordovic → Silur → Devon → Carbon → Permi**.'
                ],
                [
                  '**Liên đại Hiển Sinh (Phanerozoic)**',
                  '**2. Đại Trung Sinh (Mesozoic)** *(thuộc Hiển Sinh, KHÔNG thuộc Thái Cổ)*',
                  '3 kỷ: **Tam Điệp (Trias — kỷ đầu tiên) → Jura → Phấn Trắng (Cretaceous)**.'
                ],
                [
                  '**Liên đại Hiển Sinh (Phanerozoic)**',
                  '**3. Đại Tân Sinh (Cenozoic)** *(gần nhất)*',
                  '3 kỷ: **Paleogene → Neogene → Đệ Tứ (Quaternary)**.'
                ]
              ]
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Mẹo tránh bẫy nhớ nhanh Kỷ – Đại (Quiz 3 Câu 63–68, 96–97)',
              items: [
                '**Cambri** mở đầu **Đại Cổ Sinh** (không thuộc Tân Sinh).',
                '**Tam Điệp (Trias)** mở đầu **Đại Trung Sinh**; **Phấn Trắng** kết thúc Đại Trung Sinh.',
                '**Kỷ Đệ Tứ (Quaternary)** là kỷ trẻ nhất thuộc **Đại Tân Sinh** (KHÔNG thuộc Đại Cổ Sinh).'
              ]
            }
          ]
        }
      ]
    },

    /* ======================================================================
       CHƯƠNG 4 — Khớp Quiz 4 (110 câu)
       ====================================================================== */
    {
      id: 'chapter-4',
      chapterNumber: 4,
      title: 'Chương 4',
      subtitle: 'Nước trên bề mặt, Nước dưới đất, Biến dạng vỏ Trái Đất & Trượt lở đất',
      sourceNote:
        'Nguồn bài giảng: Nước trên bề mặt, Nước dưới đất, Biển & Đới bờ biển, Biến dạng vỏ Trái Đất & Trượt lở đất.',
      quizSummary: 'Khớp trọn bộ 110 câu Trắc nghiệm & Đúng/Sai Chương 4',
      sections: [
        {
          id: 'ch4-sec-1',
          roman: 'I',
          title: 'Thủy quyển & Động lực học Nước trên bề mặt (Sông ngòi)',
          blocks: [
            {
              type: 'table',
              caption: 'Cơ cấu phân bố nguồn nước trên Trái Đất (Thủy quyển)',
              headers: ['Nguồn nước', 'Tỷ trọng', 'Ghi chú định lượng'],
              rows: [
                ['**Đại dương & Biển mặn**', '**97,2%** tổng nước', 'Chiếm gần như toàn bộ lượng nước hành tinh.'],
                ['**Nước ngọt (Freshwater)**', '**2,8%** tổng nước', 'Trong 2,8% nước ngọt: **Băng hà & chỏm băng 68,7%** (2,15% tổng nước); **Nước dưới đất 30,1%** (gấp **100 lần** nước mặt); **Nước mặt sông hồ & khí quyển ~1,2%** (riêng nước mặt chỉ **0,3%**).']
              ]
            },
            {
              type: 'subheading',
              text: '1. Nguyên lý dòng chảy mặt & Vận chuyển trầm tích'
            },
            {
              type: 'bullets',
              items: [
                '**Nguồn cung cấp:** Không chỉ từ **nước mưa**, mà còn từ **băng tuyết tan** và **nước dưới đất**; chịu tác động trực tiếp của **biến đổi khí hậu**.',
                '**Chế độ chảy & Lưu lượng:** Sông luôn chảy từ cao xuống thấp do **trọng lực**; **cấp dòng chảy càng lớn → dòng chảy càng lớn** (**Q = A × V**).',
                '**Vận tốc & Xâm thực:** Độ dốc lớn → tốc độ chảy cao; trong mặt cắt ngang, **phần sâu nhất tương ứng nơi có vận tốc lớn nhất**. **Tốc độ dòng chảy** là nhân tố chính làm tăng xâm thực và quyết định sức tải trầm tích (**tải lượng hạt đáy ∝ v⁶** — vận tốc gấp 2 thì trọng lượng hạt mang theo gấp **64 lần**).',
                '**Dòng chảy rối vs Dòng chảy tầng:** **Dòng chảy rối** nâng và vận chuyển trầm tích hiệu quả hơn nhiều so với dòng chảy tầng.',
                '**3 phương thức vận chuyển:** Từ đất đá bị xói mòn dọc lưu vực, sông vận chuyển theo **cả cơ học (lơ lửng, tải đáy lăn/nhảy cóc) lẫn hóa học (hòa tan)** *(nói chỉ cơ học là SAI)*.'
              ]
            },
            {
              type: 'subheading',
              text: '2. Biến đổi địa hình Sông từ Thượng lưu về Hạ lưu'
            },
            {
              type: 'table',
              caption: 'Đặc trưng địa hình & trầm tích theo Mặt cắt dọc sông',
              headers: ['Khu vực / Địa hình', 'Đặc điểm nhận diện & Cơ chế hình thành'],
              rows: [
                ['**Thượng lưu**', 'Lòng sông **dốc**, thung lũng **chữ V**, xâm thực sâu chiếm ưu thế, trầm tích hạt thô.'],
                ['**Trung lưu & Hạ lưu**', 'Độ dốc & năng lượng dòng chảy **giảm xuống** → lòng sông **chữ U** và xuất hiện **khúc uốn hình rắn (Meander)** ở **cả trung lưu lẫn hạ lưu** *(nói "chỉ ở hạ lưu" là SAI)*.'],
                ['**Quy luật "Bên lở – Bên bồi"**', '• **Bên lở (bờ lõm):** có **vận tốc dòng chảy cao nhất** → xói lở mạnh.\n• **Bên bồi (bờ lồi):** có **vận tốc dòng chảy thấp nhất** → lắng đọng tạo bãi bồi.'],
                ['**Trầm tích vùng Hạ lưu**', 'Lắng đọng mạnh nhất, kích thước hạt **mịn dần** và **độ chọn lọc càng TỐT (cao)** *(Bẫy Câu 4: nói độ chọn lọc thấp là SAI; Bẫy Câu 23: khi lũ lớn vẫn có thể xuất hiện hạt thô)*.'],
                ['**Hồ sừng trâu (Oxbow lake)**', 'Đặc trưng của **vùng hạ lưu**, vốn từng là **một đoạn khúc uốn của con sông** bị cắt rời khỏi dòng chính.'],
                ['**Thềm sông (River terrace)**', 'Là **bãi bồi trước đây**, hình thành do **nâng kiến tạo** khu vực hoặc **mực nước biển hạ thấp**.'],
                ['**Tam giác châu (Delta)**', 'Bồi tích hình tam giác tại cửa sông: **đỉnh quay về thượng lưu**, **đáy hướng ra biển**.']
              ]
            }
          ]
        },
        {
          id: 'ch4-sec-2',
          roman: 'II',
          title: 'Địa chất Thủy văn: Nước dưới đất & Địa hình Karst',
          blocks: [
            {
              type: 'callout',
              variant: 'warning',
              title: 'Bẫy thuật ngữ cốt lõi: "Nước dưới đất" vs "Nước ngầm" (Quiz 4 Câu 21, 39, 46)',
              items: [
                'Nước dưới đất phân loại theo **3 tiêu chí**: **Nguồn gốc**, **Điều kiện tàng trữ** và **Hàm lượng khoáng hóa**.',
                'Theo điều kiện tàng trữ, **Nước dưới đất** gồm 3 tầng: **Nước đới thông khí + Nước ngầm (tầng đầu tiên) + Nước gian tầng**.',
                '→ Kết luận: **"Nước ngầm là nước dưới đất"** (**ĐÚNG**, Câu 39), còn nói hai khái niệm *"hoàn toàn giống nhau"* là **SAI** (Câu 21). Nước dưới đất có mặt khắp nơi, **kể cả bên dưới sa mạc Sahara**, được bổ sung từ mưa qua quá trình **thẩm thấu**.'
              ]
            },
            {
              type: 'table',
              caption: 'Phân đới Nước dưới đất theo điều kiện tàng trữ (từ trên xuống)',
              headers: ['Phân đới / Tầng', 'Vị trí & Đặc điểm dòng chảy'],
              rows: [
                [
                  '**1. Đới thông khí (Zone of Aeration)**',
                  'Tính **từ mặt đất đến mực nước cao nhất của nước dưới đất vào mùa lũ**. Nước thấm theo **hướng thẳng đứng ↓**. Gồm: **nước thổ nhưỡng, nước hấp phụ, nước màng mỏng, nước mao quản, thấu kính nước, nước đụn**. *(Nước kết tinh là nước đã tham gia vào thành phần mạng tinh thể khoáng vật)*.'
                ],
                [
                  '**2. Đới bão hòa & Nước ngầm**',
                  'Nằm **phía dưới mực nước ngầm**, nơi **lỗ rỗng đất đá lấp đầy nước**. Nước ngầm là **tầng chứa nước đầu tiên** nằm trên tầng cách nước.'
                ],
                [
                  '**3. Nước gian tầng (Có áp & Không áp)**',
                  'Tầng chứa nước nằm kẹp giữa **2 tầng cách nước** (khi có áp lực tạo giếng phun *Artesian*).'
                ]
              ]
            },
            {
              type: 'bullets',
              items: [
                '**Độ thấm & Tầng chứa / cách nước:** Hạt đất đá **càng nhỏ** → khe lỗ rỗng càng hẹp → **hệ số thấm càng nhỏ**. **Tầng Cát hạt thô** là **tầng chứa nước** tốt; **Tầng đất Sét** và **đá không nứt nẻ** (**K ≤ 0,001 m³/ngày đêm**) là **tầng cách nước** (không cho nước đi qua).',
                '**Định luật Darcy & Động lực chảy:** Nước dưới đất chảy rất chậm (**~0,3 m/ngày**) dưới động lực chính là **Trọng lực (lực hấp dẫn)** — cũng là bản chất của **Độ dốc thủy lực (H.g = Δh / L)**, chảy từ vùng có **độ dốc thủy lực cao → thấp**.',
                '**4 hoạt động địa chất chính của nước dưới đất:** **Suối nước nóng** (gia nhiệt bởi **hoạt động núi lửa**), **Mạch phun nước (Geyser)**, **Địa hình Karst** và **Hố sụp (Sinkhole)**.',
                '**Địa hình Karst:** Hình thành do nước dưới đất **hòa tan hóa học** trên **đá dễ hòa tan có hệ số thấm cao** — gồm **đá vôi, dolomite, thạch cao, đá muối** *(không chỉ riêng đá vôi và không chỉ phong hóa vật lý)*.',
                '**Ô nhiễm & Sụt lún:** Nước ngầm rất dễ ô nhiễm bởi **nước thải chưa qua xử lý**, phân bón, xâm nhập mặn. **Khai thác nước ngầm quá mức** là nguyên nhân chính gây **sụt lún đất**.'
              ]
            }
          ]
        },
        {
          id: 'ch4-sec-3',
          roman: 'III',
          title: 'Biển và Đới bờ biển (Tóm lược ôn thi cuối kỳ)',
          blocks: [
            {
              type: 'bullets',
              items: [
                '**Tổng quan & Thủy triều:** Biển chiếm **~71%** diện tích Trái Đất; đo độ sâu bằng **Sonar** và vệ tinh **Geosat**. Thủy triều gồm **nhật triều** (1 lần lên – xuống/ngày) và **bán nhật triều** (2 lần lên – xuống/ngày).',
                '**Cấu trúc đới bờ & Sóng:** Đới bờ chia thành **Backshore (bờ sau)**, **Foreshore (bờ trước)** và **Offshore (ngoài khơi)**. Chiều sâu cơ sở sóng bằng nửa bước sóng (**D = L / 2**).',
                '**Địa hình biển:** *Xâm thực* tạo vách biển (*sea cliff*), hàm ếch sóng vỗ, nền mài mòn, cổng đá, cột đá (*sea stack*); *Bồi tụ* tạo doi cát (*spit*), đê cát nối đảo (*tombolo*).',
                '**Tiến hóa Rạn san hô (Darwin):** **Rạn viền bờ (Fringing reef) → Rạn chắn bờ (Barrier reef) → Đảo san hô vòng (Atoll)**.',
                '**Khoáng sản biển sâu:** Bùn sét đỏ (**> 4.500 m**), kết hạch Sắt – Mangan (**MnO₂, Fe₂O₃**) và sunfua đa kim thủy nhiệt (**2.000 – 3.000 m**).'
              ]
            }
          ]
        },
        {
          id: 'ch4-sec-4',
          roman: 'IV',
          title: 'Biến dạng vỏ Trái Đất (Crustal Deformation)',
          blocks: [
            {
              type: 'bullets',
              items: [
                '**Định nghĩa:** **Biến dạng (Deformation)** là thuật ngữ chỉ tất cả các thay đổi về **hình dạng ban đầu hoặc kích thước** của khối đá do **hoạt động kiến tạo** (tạo nếp uốn, đứt gãy và các dãy núi như **Hoàng Liên Sơn**).',
                '**2 kiểu chuyển động kiến tạo:** **Thẳng đứng** (diện tích rộng lớn, chậm chạp) và **Nằm ngang** (phương tiếp tuyến làm vỏ bị ép, giãn, dịch chuyển ngang).',
                '**Ứng suất (Stress):**\n  • **Ứng suất đẳng hướng (Uniform stress):** Lực **tác dụng đều** theo mọi hướng *(chú ý từ "tác dụng đều", không phải "tăng đều")*.\n  • **Ứng suất dị hướng (Differential stress):** Độ lớn khác nhau theo các hướng khác nhau, gồm **Nén ép** (tạo nếp uốn, đứt gãy nghịch), **Căng giãn** (kéo giãn đá, tạo đứt gãy thuận) và **Cắt** (làm trượt và dịch chuyển đá).'
              ]
            },
            {
              type: 'table',
              caption: '3 Giai đoạn biến dạng đá & Bẫy điểm giới hạn Yield Point',
              headers: ['Giai đoạn biến dạng', 'Cơ chế & Ngưỡng giới hạn', 'Cấu trúc địa chất tạo thành'],
              rows: [
                ['**1. Biến dạng Đàn hồi (Elastic)**', 'Vật liệu **trở lại hình dạng, kích thước ban đầu** sau khi dỡ tải.', 'Biến dạng tạm thời (dưới giới hạn *Yield point*).'],
                ['**2. Biến dạng Dẻo (Ductile)**', 'Xảy ra ngay khi **vượt Yield point**: vật liệu **không trở lại hình dạng ban đầu** sau khi dỡ tải.', '**Nếp uốn (Folds):**\n• **Nếp uốn lồi (Anticline):** đá ở trung tâm **già hơn** ngoài rìa → **bẫy tích tụ dầu mỏ**.\n• **Nếp uốn lõm (Syncline):** đá trẻ nhất ở tâm.'],
                ['**3. Biến dạng Phá hủy / Giòn (Brittle)**', 'Xảy ra khi **vượt cả giới hạn đàn hồi và giới hạn dẻo** (vượt *Rupture point*).', 'Khe nứt và **Đứt gãy (Faults)** *(Vỏ Trái Đất KHÔNG chỉ có biến dạng giòn)*.']
              ]
            },
            {
              type: 'table',
              caption: 'Phân biệt 4 loại Đứt gãy chính (Quiz 4 Câu 63, 88–93)',
              headers: ['Loại Đứt gãy', 'Ứng suất tạo thành', 'Hướng trượt & Địa hình đặc trưng'],
              rows: [
                ['**Đứt gãy Thuận (Normal)**', '**Ứng suất kéo giãn**', '**Cánh treo** trượt **từ trên xuống dưới** theo mặt đứt gãy → tạo **Địa hào (Graben)** & **Địa lũy (Horst)** *(KHÔNG tạo đồng bằng châu thổ)*.'],
                ['**Đứt gãy Nghịch (Reverse)**', '**Ứng suất nén ép**', '**Cánh treo** trượt **từ dưới lên trên** theo mặt đứt gãy.'],
                ['**Đứt gãy Chờm nghịch (Thrust)**', '**Ứng suất nén ép**', 'Dạng đặc biệt của đứt gãy nghịch có **góc cắm < 15°**.'],
                ['**Đứt gãy Trượt bằng (Strike-slip)**', '**Ứng suất cắt**', 'Mặt trượt **thẳng đứng**, hai cánh chuyển dịch ngang **theo đường phương**.']
              ]
            }
          ]
        },
        {
          id: 'ch4-sec-5',
          roman: 'V',
          title: 'Trượt lở đất / Dịch chuyển khối (Mass Wasting)',
          blocks: [
            {
              type: 'bullets',
              items: [
                '**4 nhân tố chính ảnh hưởng:** **Vật liệu khối trượt**, **Nước**, **Trọng lực** và **Độ dốc sườn**.',
                '**Nguyên nhân kích hoạt:** Làm sườn dốc hơn, **đất quá bão hòa nước** (tăng tải trọng, tăng áp lực nước lỗ rỗng, giảm ma sát), **động đất** và **dòng lũ**.',
                '**Biện pháp chống đá rơi trên đường lộ:** Cả 3 giải pháp **lắp lưới, lắp bẫy đá và phun xi măng** đều có hiệu quả.'
              ]
            },
            {
              type: 'table',
              caption: 'Phân loại 3 cơ chế Dịch chuyển khối theo độ gắn kết vật liệu',
              headers: ['Cơ chế', 'Loại vật liệu', 'Đặc trưng chuyển động cần nhớ'],
              rows: [
                ['**Chảy (Flow) & Bò/Trườn (Creep)**', 'Vật liệu **bở rời**', '**Bò / Trườn (Creep):** khối trượt di chuyển **rất chậm trong thời gian dài** theo sườn dốc trên vật liệu bở rời.'],
                ['**Trượt (Slide / Slump)**', 'Vật liệu **gắn kết tương đối**', 'Khối đất đá trượt dọc theo một mặt trượt xác định.'],
                ['**Rơi (Fall)**', 'Vật liệu **cứng, độ gắn kết tốt** (đá kết tinh, đá trầm tích)', 'Chỉ xảy ra ở các **vách đá đứng** (đá rơi tự do / nảy bật).']
              ]
            },
            {
              type: 'callout',
              variant: 'warning',
              title: '4 Câu đã hiệu chỉnh chuẩn theo kết quả LMS (Quiz 4 Câu 95, 100, 102, 107)',
              items: [
                '**Câu 95:** Vật liệu cứng, gắn kết tốt (đá kết tinh, đá trầm tích) dịch chuyển khối → chọn **Rơi** *(không chọn Trượt đá)*.',
                '**Câu 100:** Biến dạng chỉ tất cả thay đổi ở **Hình dạng ban đầu hoặc kích thước** *(cả hai yếu tố)*.',
                '**Câu 102:** Tác động của thảm thực vật với trượt lở → key LMS chốt **Giảm hoạt động trượt lở**.',
                '**Câu 107:** Ứng suất đẳng hướng là **Lực tác dụng đều theo mọi hướng** *(tránh nhầm "tăng đều")*.'
              ]
            }
          ]
        }
      ]
    },

    /* ======================================================================
       CHƯƠNG 5 — Khớp Quiz 5 (28 câu)
       ====================================================================== */
    {
      id: 'chapter-5',
      chapterNumber: 5,
      title: 'Chương 5',
      subtitle: 'Bản đồ địa hình, Khí quyển, Khí hậu, Biến đổi khí hậu & Tài nguyên',
      sourceNote:
        'Nguồn bài giảng: Thực hành Bản đồ địa hình, Khí quyển & Khí hậu (26 trang) và Biến đổi khí hậu & Tài nguyên Trái Đất (32 trang).',
      quizSummary: 'Khớp trọn bộ 28 câu Trắc nghiệm & Đúng/Sai Chương 5 + Ôn thi cuối kỳ',
      sections: [
        {
          id: 'ch5-sec-1',
          roman: 'I',
          title: 'Thực hành Bản đồ địa hình & Cao độ tuyệt đối',
          blocks: [
            {
              type: 'bullets',
              items: [
                '**Bản đồ địa hình:** Là **tập hợp các đường đồng mức (contour lines)** nối các điểm cùng cao độ; giúp **khoanh vùng độ dốc tương ứng** (đường sít nhau → sườn dốc, thưa → thoải) và cung cấp thông tin về **phân bố độ cao địa vật**.',
                '**Địa hình vs Cao độ:** **Địa hình** là **hình dáng chung của các yếu tố địa chất**; thông số **cao độ và địa hình KHÔNG phải là một**.',
                '**Cao độ tuyệt đối vs Chiều cao:** **Cao độ tuyệt đối** đo từ **mặt nước thủy chuẩn** (mực nước biển trung bình), còn **chiều cao** đo từ chân vật thể / mặt đất → **không thể so sánh trực tiếp** hai đại lượng này.',
                '**Quy chuẩn ghi chép thực hành:** Tài liệu địa chất viết bằng tiếng nước ngoài **cần dịch sang tiếng Việt**; nội dung ghi chép dựa vào **Tài liệu tham khảo / Báo cáo địa chất** *(không phải Cột địa tầng)*.'
              ]
            },
            {
              type: 'callout',
              variant: 'formula',
              title: 'Bài toán mẫu tính Cao độ bàn chân (Quiz 4 Câu 96 & Quiz 5 Câu 2)',
              items: [
                '**Đề bài:** Sinh viên cao **1,7 m** đang ngồi học ở lầu 2 (sàn lầu 2 cao **8 m** so với mặt đất), biết cao độ mặt đất là **+5 m**. Hỏi cao độ bàn chân?',
                '**Cách tính:** **Cao độ bàn chân = Cao độ mặt đất (+5 m) + Chiều cao sàn lầu 2 (8 m) = +13 m**. *(Chiều cao cơ thể 1,7 m là dữ kiện gây nhiễu vì đề hỏi vị trí bàn chân!)*'
              ]
            }
          ]
        },
        {
          id: 'ch5-sec-2',
          roman: 'II',
          title: 'Thành phần & Cấu trúc 5 tầng Khí quyển',
          blocks: [
            {
              type: 'paragraph',
              text: 'Thành phần **không khí khô** của khí quyển Trái Đất gồm: **78,08% Nitơ (N₂)** *(chiếm tỷ lệ cao nhất)*, **20,95% Oxi (O₂)**, **0,93% Argon (Ar)** và **~0,038–0,04% CO₂**. Cây xanh giải phóng **O₂** qua quá trình **quang hợp** và giải phóng **CO₂** qua **hô hấp** và **phân hủy xác thực vật sau khi chết**.'
            },
            {
              type: 'table',
              caption: 'Cấu trúc 5 tầng Khí quyển từ mặt đất lên cao',
              headers: ['Tầng Khí quyển', 'Độ cao gần đúng', 'Đặc điểm nổi bật cần nhớ'],
              rows: [
                ['**1. Tầng Đối lưu (Troposphere)**', '**0 – 14/20 km**', '**Gần mặt đất nhất**; chứa hầu hết hơi nước và diễn ra mọi hiện tượng thời tiết (**mây, mưa, gió, sương mù**).'],
                ['**2. Tầng Bình lưu (Stratosphere)**', 'Đến **~50 km**', 'Chứa **Tầng Ozon (Ozone Layer)** (~15–35 km) hấp thụ tia UV. Máy bay thương mại bay ở vùng đỉnh đối lưu / đáy bình lưu (~10–12 km).'],
                ['**3. Tầng Trung quyển / Giữa (Mesosphere)**', 'Đến **~85 km**', 'Nhiệt độ giảm mạnh theo độ cao, đốt cháy thiên thạch nhỏ.'],
                ['**4. Tầng Nhiệt / Điện ly (Thermosphere / Ionosphere)**', 'Đến **~690 km**', 'Phản xạ sóng vô tuyến, xảy ra hiện tượng cực quang.'],
                ['**5. Tầng Ngoại quyển / Ngoài (Exosphere)**', 'Đến **~10.000 km**', 'Không gian quỹ đạo vệ tinh *(máy bay thương mại KHÔNG thể hoạt động ở tầng ngoài)*.']
              ]
            }
          ]
        },
        {
          id: 'ch5-sec-3',
          roman: 'III',
          title: 'Bức xạ, Hoàn lưu Khí quyển, Mây & Khí hậu',
          blocks: [
            {
              type: 'bullets',
              items: [
                '**Truyền nhiệt & Bức xạ:** Trái Đất nhận năng lượng từ Mặt Trời qua **bức xạ nhiệt** (sóng điện từ). Càng gần **2 cực**, góc nhập xạ càng nhỏ → **bức xạ nhận được càng giảm**.',
                '**Hoàn lưu khí quyển:** Nguyên nhân chính là sự **chênh lệch nhiệt độ và áp suất không khí** trên bề mặt Trái Đất. Trục Trái Đất nghiêng **23,45°** tạo các mùa và **3 vòng hoàn lưu** ở mỗi bán cầu: **Hadley (0–30°)**, **Ferrel (30–60°)** và **Địa cực (60–90°)**.',
                '**Phân bố Hoang mạc lớn:** Nằm dọc theo **Chí tuyến Bắc và Chí tuyến Nam** (vĩ độ 23,5°–30°) do dòng không khí giáng áp cao cận nhiệt đới khô nóng của vòng hoàn lưu Hadley.',
                '**Hiệu ứng Coriolis & Hướng xoáy bão:** Do Trái Đất tự quay, bão xoáy **ngược chiều kim đồng hồ ở Bắc bán cầu** và **thuận chiều kim đồng hồ ở Nam bán cầu**. *(Lưu ý: **Xoáy thuận / Cyclone** quy mô hàng trăm–nghìn km kéo dài nhiều ngày khác hẳn **Lốc xoáy / Tornado** quy mô nhỏ vài chục–trăm mét chỉ tồn tại vài phút–giờ)*.',
                '**Mây & Mưa:** **Sự ngưng tụ hơi nước** trực tiếp tạo ra mây và mưa (bốc hơi → lên cao gặp lạnh → ngưng tụ thành mây → giọt đủ nặng rơi thành mưa).\n  • **Mây tầng cao (> 6.000 m):** **Cirrus** (mây xoăn tóc: cao, trắng, mỏng), *Cirrostratus*, *Cirrocumulus*.\n  • **Mây tầng thấp (< 2.000 m):** **Stratus** (mây tầng), **Stratocumulus**, **Nimbostratus** (mây vũ tầng gây mưa kéo dài — *KHÔNG phải mây tầng cao!*).',
                '**Khí hậu Việt Nam:** Nằm trong đới khí hậu **Nhiệt đới gió mùa (Tropical Monsoon)**.'
              ]
            }
          ]
        },
        {
          id: 'ch5-sec-4',
          roman: 'IV',
          title: 'Biến đổi Khí hậu, Cơ cấu Năng lượng & Tài nguyên Đất hiếm',
          blocks: [
            {
              type: 'table',
              caption: 'Số liệu trọng tâm Biến đổi khí hậu & Năng lượng toàn cầu',
              headers: ['Chủ đề', 'Số liệu định lượng cần nhớ cho bài thi cuối kỳ'],
              rows: [
                ['**7 Khí nhà kính chính**', '**CO₂, CH₄, N₂O, HFCs, PFCs, SF₆, NF₃**.'],
                ['**Tổng phát thải KNK toàn cầu (49,4 tỷ tấn CO₂eq)**', '**Năng lượng: 73,2%** • **Nông – Lâm – Sử dụng đất: 18,4%** • **Công nghiệp: 5,2%** • **Chất thải: 3,2%**.'],
                ['**Cơ cấu Năng lượng sơ cấp thế giới (~160.000 TWh)**', '**Nhiên liệu hóa thạch chiếm 85%** (**Dầu mỏ 34%**, **Than đá 27%**, **Khí tự nhiên 24%**); **Thủy điện 6%**; **Điện hạt nhân 5%**; **Năng lượng tái tạo 4%**.']
              ]
            },
            {
              type: 'table',
              caption: 'Hệ số làm giàu tạo quặng kinh tế & Trữ lượng Đất hiếm Việt Nam',
              headers: ['Nguyên tố / Tài nguyên', 'Hàm lượng trung bình vỏ / Trữ lượng', 'Hệ số làm giàu / Phân bố trọng điểm'],
              rows: [
                ['**Nhôm (Al)**', '~**8%**', 'Cần làm giàu **3 – 4 lần** để thành quặng kinh tế.'],
                ['**Sắt (Fe)**', '~**5,8%**', 'Cần làm giàu **6 – 7 lần**.'],
                ['**Đồng (Cu)**', 'Hàm lượng vết', 'Cần làm giàu **100 – 200 lần**.'],
                ['**Vàng (Au) & Crom (Cr)**', 'Hàm lượng rất nhỏ', 'Cần làm giàu **4.000 – 5.000 lần**.'],
                ['**Đất hiếm Việt Nam**', '**~22 triệu tấn (đứng thứ 2 thế giới)**', 'Tập trung tại **Nậm Xe, Đông Pao (Lai Châu)**, **Mường Hum (Lào Cai)** và **Yên Phú (Yên Bái)**.']
              ]
            }
          ]
        }
      ]
    },

    /* ======================================================================
       CHƯƠNG 6 — Khớp Quiz 6 (40 câu)
       ====================================================================== */
    {
      id: 'chapter-6',
      chapterNumber: 6,
      title: 'Chương 6',
      subtitle: 'Kinh tế Tuần hoàn, Pháp lý Môi trường & Tổng hợp 12 Bẫy LMS',
      sourceNote:
        'Nguồn bài giảng: Kinh tế Tuần hoàn (23 trang, TS. Đặng Thương Huyền), Hướng dẫn tự học KTTH & Bảng đối chiếu 12 bẫy LMS toàn môn.',
      quizSummary: 'Khớp trọn bộ 40 câu Trắc nghiệm & Đúng/Sai Chương 6 + Tổng kết toàn khóa',
      sections: [
        {
          id: 'ch6-sec-1',
          roman: 'I',
          title: 'Khái niệm & So sánh Kinh tế Tuyến tính vs Kinh tế Tuần hoàn',
          blocks: [
            {
              type: 'callout',
              variant: 'info',
              title: 'Định nghĩa chuẩn (Khoản 1 Điều 142 Luật Bảo vệ Môi trường 2020)',
              items: [
                '**Kinh tế tuần hoàn (KTTH)** là mô hình kinh tế trong đó các hoạt động **thiết kế, sản xuất, tiêu dùng và dịch vụ** nhằm **4 mục tiêu cốt lõi**: (1) **giảm khai thác nguyên liệu, vật liệu**; (2) **kéo dài vòng đời sản phẩm**; (3) **hạn chế chất thải phát sinh**; và (4) **giảm thiểu tác động xấu đến môi trường**.',
                '*Lưu ý bẫy:* Khái niệm KTTH lần đầu luật hóa năm **2020** (Luật 2014 chưa có), hướng tới **"hạn chế chất thải phát sinh"** chứ không tuyên bố *"loại bỏ hoàn toàn chất thải"*.'
              ]
            },
            {
              type: 'table',
              caption: 'Đối chiếu Kinh tế Tuyến tính vs Kinh tế Tuần hoàn',
              headers: ['Tiêu chí so sánh', 'Kinh tế Tuyến tính (Linear)', 'Kinh tế Tuần hoàn (Circular)'],
              rows: [
                ['**Chuỗi vận hành**', 'Khai thác → Sản xuất → Tiêu dùng → **Vứt bỏ** (*Take – Make – Dispose*).', 'Vòng lặp khép kín: Thiết kế bền vững → Bảo trì → Tái sử dụng → Tái chế → Tái tạo.'],
                ['**Cách tiếp cận**', '**Lấy sản phẩm làm trung tâm** (bán đứt, sản phẩm dùng một lần).', '**Hướng tới dịch vụ** (chia sẻ, cho thuê, thu hồi, kéo dài vòng đời).'],
                ['**Mục tiêu lợi nhuận & Môi trường**', '**Lợi nhuận ngắn hạn**; giảm thiểu tác động môi trường thụ động.', '**Lợi nhuận & tính bền vững dài hạn**; **tối đa hóa lợi ích môi trường và giá trị tài nguyên**.'],
                ['**Nguồn năng lượng ưu tiên**', 'Nhiên liệu hóa thạch hữu hạn (than đá, dầu mỏ).', '**Năng lượng tái tạo** (mặt trời, gió, sinh khối bền vững).']
              ]
            }
          ]
        },
        {
          id: 'ch6-sec-2',
          roman: 'II',
          title: '3 Nguyên tắc cốt lõi, Khung RESOLVE & Sơ đồ Cánh bướm',
          blocks: [
            {
              type: 'bullets',
              items: [
                '**3 nguyên tắc nền tảng (Ellen MacArthur Foundation):** (1) Loại bỏ chất thải và ô nhiễm **ngay từ khâu thiết kế**; (2) Tuần hoàn sản phẩm và vật liệu ở giá trị cao nhất; (3) Tái tạo hệ tự nhiên.',
                '**Giai đoạn quan trọng nhất là THIẾT KẾ:** Vì khâu thiết kế **quyết định khả năng sửa chữa, tái sử dụng và tái chế** của sản phẩm ngay từ đầu *(không ưu tiên tái chế thay vì thiết kế)*.',
                '**Khung hành động RESOLVE:** **R**egenerate (Tái tạo) – **S**hare (Chia sẻ) – **O**ptimize (Tối ưu hóa) – **L**oop (Khép kín vòng lặp) – **V**irtualize (Số hóa) – **E**xchange (Chuyển đổi công nghệ).'
              ]
            },
            {
              type: 'table',
              caption: 'Hai chu trình trong Sơ đồ Cánh bướm (Butterfly Diagram)',
              headers: ['Chu trình', 'Đối tượng vật liệu', 'Hoạt động đặc trưng'],
              rows: [
                [
                  '**Chu trình Sinh học (Biological Cycle)**',
                  'Chất thải **hữu cơ có thể phân hủy sinh học hoàn toàn** *(không phải chất thải khó phân hủy)*.',
                  'Phân hủy sinh học chất thải hữu cơ, **phân hủy kỵ khí (anaerobic digestion)** tạo biogas, chuyển đổi sinh khối trả dưỡng chất tái tạo đất.'
                ],
                [
                  '**Chu trình Kỹ thuật (Technical Cycle)**',
                  'Vật liệu hữu hạn (kim loại, nhựa, linh kiện công nghiệp).',
                  'Chia sẻ, bảo trì, tái sử dụng, **tân trang**, **tái sản xuất** và **tái chế**.'
                ]
              ]
            }
          ]
        },
        {
          id: 'ch6-sec-3',
          roman: 'III',
          title: 'Khung Pháp lý Việt Nam, Cơ chế EPR & Mô hình thực tiễn',
          blocks: [
            {
              type: 'table',
              caption: 'Hệ thống văn bản pháp lý về Kinh tế tuần hoàn tại Việt Nam',
              headers: ['Văn bản pháp lý', 'Nội dung cốt lõi cần ghi nhớ'],
              rows: [
                ['**Luật Bảo vệ Môi trường 2020** (Điều 142 & Điều 5 khoản 11)', 'Chính thức luật hóa khái niệm **Kinh tế tuần hoàn** và quy định **EPR (Trách nhiệm mở rộng của nhà sản xuất/nhập khẩu)** — chịu trách nhiệm môi trường trong toàn bộ vòng đời sản phẩm.'],
                ['**Nghị định 08/2022/NĐ-CP** (Điều 138–140)', 'Quy định chi tiết tiêu chí, lộ trình, cơ chế khuyến khích KTTH và hướng dẫn thực thi **EPR**.'],
                ['**Quyết định 687/QĐ-TTg** (07/06/2022)', 'Phê duyệt **Đề án phát triển Kinh tế tuần hoàn ở Việt Nam** *(chính sách cốt lõi — không phải Chương trình biến đổi khí hậu)*.'],
                ['**Quyết định 01/2022/QĐ-TTg**', 'Ban hành danh mục lĩnh vực, cơ sở phát thải khí nhà kính phải thực hiện kiểm kê.']
              ]
            },
            {
              type: 'callout',
              variant: 'tip',
              title: '2 Số liệu rác thải hay hỏi trong Quiz 6',
              items: [
                '**Tỷ lệ thu gom rác thải tại TP.HCM (năm 2019):** Đạt **> 90%** *(nói < 70% là SAI)*.',
                '**Xả thải rác nhựa ra đại dương:** Việt Nam thuộc **Top 10 quốc gia** xả thải rác nhựa lớn nhất thế giới *(KHÔNG đứng đầu / Top 1)*.'
              ]
            },
            {
              type: 'table',
              caption: '5 Mô hình thực hành Kinh tế tuần hoàn tiêu biểu tại Việt Nam',
              headers: ['Mô hình / Doanh nghiệp', 'Điểm đặc trưng cần nhớ khi thi'],
              rows: [
                ['**VAC / VRAC (Vườn – Ao – Chuồng)**', 'Mô hình KTTH **đầu tiên tại Việt Nam** thực hiện có chủ đích tận dụng lại phế thải trong **nông nghiệp** *(không phải Lúa – Cá)*.'],
                ['**Vinamilk**', 'Áp dụng quy tắc **3R: Giảm thiểu – Tái sử dụng – Tái chế** (biogas, phân bón hữu cơ từ trang trại bò sữa — *không có bước Vứt bỏ*).'],
                ['**Heineken Việt Nam**', 'Giảm phát thải CO₂ dựa trên **Tuần hoàn nước – Tái sử dụng (chai, nắp, két bia) – Sản xuất năng lượng tái tạo / sinh khối**.'],
                ['**PRO Việt Nam** *(Unilever, Coca-Cola, Duy Tân...)*', '**Tổ chức trung gian** của các thành viên (nhà sản xuất/nhập khẩu) tham gia tổ chức thu gom, tái chế bao bì theo quy định **EPR**.'],
                ['**Gomi**', 'Mô hình tái chế nhựa và phát triển sản phẩm từ nhựa tái chế.']
              ]
            }
          ]
        },
        {
          id: 'ch6-sec-4',
          roman: 'IV',
          title: 'Bảng tổng kết 12 điểm bẫy LMS toàn khóa (Tra cứu nhanh trước giờ thi)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Tổng hợp đầy đủ **12 điểm "tử huyệt"** sinh viên hay chọn nhầm nhất hoặc có chênh lệch giữa đánh dấu tài liệu và slide bài giảng gốc xuyên suốt cả 4 bộ Quiz LMS:'
            },
            {
              type: 'table',
              caption: 'Bảng đối chiếu 12 câu bẫy & câu lỗi Key LMS trọng điểm toàn học phần GE1013',
              headers: ['Bộ Quiz & Câu', 'Nội dung / Mệnh đề bẫy', 'Đáp án chuẩn', 'Nguyên lý gốc từ Slide bài giảng'],
              rows: [
                ['**Quiz 1** · Câu 1, 8, 11, 51, 75, 97', '"Theo thang Mohs, khoáng vật A cứng gấp N lần B" (kể cả Kim cương gấp 10 lần Talc).', '**SAI (tất cả)**', 'Thang Mohs là thang xếp hạng tương đối, không phải bội số tuyến tính.'],
                ['**Quiz 1** · Câu 10 vs 69, 96', 'Nguồn gốc hình thành đỉnh núi Everest.', '**Hội tụ / Hút chìm mảng**', 'Va chạm mảng Ấn Độ – Á–Âu. Câu 10 nói do phun trào núi lửa là Sai.'],
                ['**Quiz 1** · Câu 34, 35, 58, 124, 125, 129', 'Mã môn học và tỷ trọng điểm đánh giá.', '**GE1013 · 20–20–30–30**', 'Quá trình 20% (thay GK; Quiz+Thi thử LMS = 10%), TN 20% (3 buổi, điểm liệt), Thực địa 30%, Cuối kỳ 30%.'],
                ['**Quiz 2** · Câu 6 vs 36', '"Sóng S thuộc loại sóng gì?"', '**Câu 36: Sóng thứ cấp** *(Câu 6 lỗi key: A)*', 'Khoa học chuẩn là Sóng thứ cấp (sóng ngang). Riêng Câu 6 LMS từng gán lỗi key sang A.'],
                ['**Quiz 2** · Câu 46, 57, 92, 93', 'Phân loại "Bóc vỏ hóa tròn" & "Kết tinh tinh thể".', '**Phong hóa Cơ học**', 'Slide bài giảng Phong hóa của bộ môn (tr. 8–12) xếp cả hai vào Phong hóa cơ học.'],
                ['**Quiz 2** · Câu 53 vs 62', '"Phong hóa – Dịch chuyển khối – Xói mòn là 3 quá trình bề mặt Trái Đất."', '**ĐÚNG (Slide tr. 3)**', 'Câu 62 chốt Đúng; Câu 53 file Word cũ tô nhầm sang Sai — chuẩn là Đúng.'],
                ['**Quiz 3** · Câu 10, 37, 38', 'Tỷ lệ Đá trầm tích trong vỏ vs trên bề mặt.', '**~5% vỏ · 75% bề mặt**', 'Chỉ chiếm ~5% thể tích vỏ (nói 50% là Sai) nhưng phủ 75% bề mặt.'],
                ['**Quiz 3** · Câu 2 vs 18', 'Điều kiện quan trọng nhất gây biến chất.', '**Nhiệt độ (Câu 18 Đúng)**', 'Nhiệt độ cung cấp năng lượng phá vỡ liên kết và tái kết tinh (Áp suất là Sai).'],
                ['**Quiz 4** · Câu 4, 31 & **Quiz 3** · 17, 49', 'Kích thước hạt, độ mài tròn & độ chọn lọc ở hạ lưu / xa nguồn.', '**Mịn, tròn, chọn lọc TỐT**', 'Vận chuyển càng xa nguồn → hạt càng mịn, tròn nhẵn, độ chọn lọc càng cao.'],
                ['**Quiz 4** · Câu 21 vs 39, 46', 'Quan hệ giữa "Nước dưới đất" và "Nước ngầm".', '**Nước ngầm là nước dưới đất**', 'Nước dưới đất gồm 3 đới (thông khí + nước ngầm + gian tầng) → không đồng nhất hoàn toàn (Câu 21 Sai).'],
                ['**Quiz 4** · Câu 66, 67', '"Vượt yield point thì bắt đầu biến dạng giòn / bị phá hủy."', '**SAI (cả 2 câu)**', 'Vượt Yield point chuyển sang **biến dạng dẻo**; chỉ khi vượt Rupture point mới phá hủy giòn.'],
                ['**Quiz 4** · Câu 95, 100, 102, 107', '4 câu hiệu chỉnh trực tiếp theo key chấm LMS.', '**95: c · 100: a · 102: b · 107: d**', '95: **Rơi**; 100: **Hình dạng ban đầu hoặc kích thước**; 102: **Giảm hoạt động trượt lở**; 107: **Lực tác dụng đều theo mọi hướng**.']
              ]
            }
          ]
        }
      ]
    }
  ]
};
