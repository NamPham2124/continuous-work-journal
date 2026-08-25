const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with sample Continuous Work Journal data...");

  // 1. Month: August 2026
  const month = await prisma.month.upsert({
    where: { year_month: { year: 2026, month: 8 } },
    update: {},
    create: {
      year: 2026,
      month: 8,
      title: "August 2026",
      goals: "Hoàn thành module VSLAM, nghiên cứu Camera Geometry, triển khai Pose Estimation và tối ưu hóa hệ thống.",
      summary: "Đang tiến hành nghiên cứu sâu về monocular visual odometry và chuyển đổi hệ tọa độ.",
      completedSummary: "Đã hoàn thành module camera calibration và intrinsic matrix parser.",
      unresolvedIssues: "Vấn đề xác định Z coordinate và xử lý scale ambiguity trong monocular VO.",
    },
  });

  // 2. Week: Week 35 (25/08/2026 - 31/08/2026)
  const week = await prisma.week.upsert({
    where: { year_weekNumber: { year: 2026, weekNumber: 35 } },
    update: {},
    create: {
      monthId: month.id,
      year: 2026,
      weekNumber: 35,
      startDate: "2026-08-25",
      endDate: "2026-08-31",
      title: "Week 35 (25/08 - 31/08)",
      goals: "Hoàn thiện pipeline tính pose camera từ 2D-3D correspondences (PnP) và Monocular VO.",
      summary: "Bắt đầu tuần với việc làm rõ coordinate transformation giữa camera và thế giới thực.",
    },
  });

  // 3. Daily Report: 25/08/2026
  const dailyReport25 = await prisma.dailyReport.upsert({
    where: { date: "2026-08-25" },
    update: {},
    create: {
      weekId: week.id,
      date: "2026-08-25",
      yesterdaySummary: "- Đã học về camera coordinate và nguyên lý Visual Odometry.\n- Đã khảo sát các phương pháp Feature Matching (ORB, SIFT).",
      todayPlan: "- Implement coordinate transformation giữa World và Camera frame.\n- Hiểu rõ thuật toán PnP (Perspective-n-Point).\n- Test thử nghiệm với monocular VO dataset.",
      issuesSummary: "- Chưa hiểu rõ trục Z trong hệ tọa độ camera.\n- Không biết lấy world coordinate như thế nào.",
      dailySummary: "Đã hiểu sâu về trục Z (chiều sâu depth từ tâm camera), giải quyết xong issue #1 qua thảo luận với AI, bắt đầu code module PnP.",
    },
  });

  // Check if sample sessions already exist for 25/08/2026
  const existingSessions = await prisma.session.findMany({
    where: { dailyReportId: dailyReport25.id },
  });

  if (existingSessions.length === 0) {
    // 4. Session 1: Morning Session - 25/08/2026
    const sessionMorning25 = await prisma.session.create({
      data: {
        dailyReportId: dailyReport25.id,
        title: "Morning Session",
        startTime: "08:00",
        endTime: "12:00",
        previousSummary: "Hôm qua đã nghiên cứu cách tính pose camera và khảo sát các thư viện hỗ trợ.",
        currentPlan: "- Tìm hiểu coordinate transformation (World -> Camera -> Image).\n- Implement phần tính pose ban đầu.\n- Test với camera monocular.",
        sessionSummary: "Đã phân tích kỹ hệ tọa độ camera. Đặt issue về trục Z và đã được AI giải thích rõ ràng. Sẵn sàng cho buổi chiều.",
        status: "COMPLETED",
        tasks: {
          create: [
            { title: "Nghiên cứu ma trận Extrinsic [R|t]", completed: true, order: 0 },
            { title: "Làm rõ quy ước trục X, Y, Z trong Camera Frame", completed: true, order: 1 },
            { title: "Triển khai hàm Back-projection từ 2D sang 3D", completed: true, order: 2 },
            { title: "Tích hợp Perspective-n-Point solver", completed: false, order: 3 },
          ],
        },
      },
    });

    // Issue 1 in Morning Session:
    await prisma.issue.create({
      data: {
        sessionId: sessionMorning25.id,
        title: "Chưa hiểu rõ Z trong hệ tọa độ camera",
        description: "Tôi chưa hiểu Z là khoảng cách từ camera đến vật thể (depth) hay khoảng cách đến sàn nhà, và chiều Z dương hướng về đâu?",
        status: "SOLVED",
        solution: "Trục Z trong camera frame (OpenCV) luôn hướng ra phía trước (forward optical axis). Zc chính là chiều sâu depth từ mặt phẳng camera tới vật thể 3D.",
        chatThread: {
          create: {
            title: "Thảo luận về Camera Coordinate Z-axis",
            messages: {
              create: [
                {
                  role: "user",
                  content: "Tôi không hiểu X, Y, Z trong camera coordinate. Z là khoảng cách tới vật thể hay khoảng cách tới mặt đất?",
                },
                {
                  role: "assistant",
                  content: `### 📐 Hệ tọa độ Camera (Camera Frame) trong Computer Vision

Trong chuẩn thị giác máy tính (OpenCV / ROS REP 103):

1. **Gốc tọa độ ($O_c$):** Đặt tại Optical Center (tâm quang học cảm biến).
2. **Trục $X_c$:** Hướng sang **phải** của ảnh.
3. **Trục $Y_c$:** Hướng xuống **dưới**.
4. **Trục $Z_c$ (Optical Axis):** Hướng **về phía trước** (hướng nhìn của camera).

👉 **Kết luận:** $Z_c$ chính là **khoảng cách chiều sâu (Depth)** từ cảm biến tới điểm vật thể trong không gian 3D, **KHÔNG PHẢI** khoảng cách tới mặt đất.`,
                },
                {
                  role: "user",
                  content: "Vậy nếu biết Intrinsic Matrix K thì làm sao chuyển từ điểm 2D pixel sang tọa độ camera 3D nếu đã có Z?",
                },
                {
                  role: "assistant",
                  content: `### 🔄 Phép chiếu ngược (Back-projection)

Ma trận nội suy $K$:
$$K = \\begin{bmatrix} f_x & 0 & c_x \\\\ 0 & f_y & c_y \\\\ 0 & 0 & 1 \\end{bmatrix}$$

Khi có tọa độ pixel $(u, v)$ và chiều sâu $Z_c$, ta tính ngược lại:
\`\`\`python
X_c = (u - c_x) * Z_c / f_x
Y_c = (v - c_y) * Z_c / f_y
P_c = np.array([X_c, Y_c, Z_c])
\`\`\`
Rất đơn giản và trực quan!`,
                },
              ],
            },
          },
        },
      },
    });

    // Issue 2 in Morning Session:
    await prisma.issue.create({
      data: {
        sessionId: sessionMorning25.id,
        title: "Không biết lấy world coordinate như thế nào",
        description: "Cần xác định điểm mốc chuẩn (Origin) của World Frame để tính chuyển đổi tọa độ tương đối giữa các khung hình.",
        status: "INVESTIGATING",
        chatThread: {
          create: {
            title: "World coordinate setup discussion",
            messages: {
              create: [
                {
                  role: "user",
                  content: "Trong monocular VO, thường người ta chọn World Frame như thế nào ở frame đầu tiên?",
                },
                {
                  role: "assistant",
                  content: `Trong Visual Odometry (VO) / SLAM cơ bản:
- **Frame đầu tiên ($F_0$):** Thường được gán làm gốc tọa độ thế giới (World Frame).
- Khi đó $R_{0} = I_{3\\times 3}$ (Ma trận đơn vị) và $t_0 = [0, 0, 0]^T$.
- Các pose tiếp theo ($F_1, F_2, ...$) sẽ được tính tương đối theo $F_0$.`,
                },
              ],
            },
          },
        },
      },
    });

    // 5. Session 2: Afternoon Session - 25/08/2026 (Linked to Morning Session)
    const sessionAfternoon25 = await prisma.session.create({
      data: {
        dailyReportId: dailyReport25.id,
        title: "Afternoon Session",
        startTime: "14:00",
        endTime: "18:00",
        previousSessionId: sessionMorning25.id,
        previousSummary: "Buổi sáng: Đã hiểu rõ trục Z trong Camera Frame và viết xong hàm Back-projection. Đang cần làm PnP solver.",
        currentPlan: "- Viết module PnP (Perspective-n-Point) bằng OpenCV.\n- Chạy thử nghiệm với 100 frame đầu tiên trong KITTI dataset.",
        sessionSummary: "Đã hoàn thành module PnP cơ bản, test sơ bộ trên 50 frame chạy ổn định.",
        status: "COMPLETED",
        tasks: {
          create: [
            { title: "Viết hàm solvePnP wrapper", completed: true, order: 0 },
            { title: "Filter inliers bằng RANSAC", completed: true, order: 1 },
            { title: "Vẽ trajectory 2D trên màn hình", completed: true, order: 2 },
          ],
        },
      },
    });

    // 6. Session 3: Evening Session - 25/08/2026 (Linked to Afternoon Session)
    await prisma.session.create({
      data: {
        dailyReportId: dailyReport25.id,
        title: "Evening Session",
        startTime: "20:00",
        endTime: "22:30",
        previousSessionId: sessionAfternoon25.id,
        previousSummary: "Buổi chiều đã test PnP trên 50 frame KITTI dataset, độ trôi (drift) còn khá lớn ở khúc cua.",
        currentPlan: "- Nghiên cứu Bundle Adjustment rút gọn (Local BA) để giảm drift.\n- Đọc tài liệu ORB-SLAM3 phần tracking.",
        sessionSummary: "Đã nắm được cấu trúc Local Bundle Adjustment, sẽ áp dụng vào buổi sáng ngày 26.",
        status: "COMPLETED",
        tasks: {
          create: [
            { title: "Đọc paper ORB-SLAM3 section III", completed: true, order: 0 },
            { title: "Thiết kế g2o optimizer graph", completed: false, order: 1 },
          ],
        },
      },
    });
  }

  console.log("Seeding complete! Database is populated with initial connected sessions.");
}

main()
  .catch((e) => {
    console.error("Error during seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
