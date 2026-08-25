import { LLMProvider, LLMGenerateOptions } from "./LLMProvider";

export class BuiltinProvider implements LLMProvider {
  id = "builtin";
  name = "Built-in Intelligent Assistant (Local/Offline)";

  async generateResponse(options: LLMGenerateOptions): Promise<string> {
    const lastMsg = options.messages[options.messages.length - 1]?.content.toLowerCase() || "";
    const context = options.context || "";

    // If context contains Camera / Coordinate / VSLAM
    if (
      lastMsg.includes("z") ||
      lastMsg.includes("tọa độ") ||
      lastMsg.includes("coordinate") ||
      lastMsg.includes("camera") ||
      lastMsg.includes("pnp") ||
      context.includes("coordinate") ||
      context.includes("camera")
    ) {
      return `### 📐 Giải thích chi tiết về Hệ tọa độ Camera & Trục Z

Chào bạn! Dựa vào thông tin phiên làm việc và issue bạn đang gặp phải, đây là giải thích trực quan:

#### 1. Trục Z trong Hệ tọa độ Camera (Camera Coordinate System)
- **Hệ quy chiếu Camera (Camera Frame):** Tâm $O_c$ thường nằm tại tâm quang học của camera (Optical Center).
- **Quy ước chuẩn (OpenCV / Computer Vision):**
  - **Trục $X_c$:** Hướng sang **phải** của cảm biến ảnh (Right).
  - **Trục $Y_c$:** Hướng xuống **dưới** (Down).
  - **Trục $Z_c$ (Optical Axis):** Hướng **về phía trước** theo hướng nhìn của camera (Forward / Out of camera).
- **Ý nghĩa của $Z_c$:** $Z_c$ chính là **khoảng cách chiều sâu (Depth)** từ mặt phẳng cảm biến camera tới điểm vật thể trong không gian 3D, **KHÔNG PHẢI** khoảng cách tới sàn nhà (trừ khi camera hướng thẳng xuống sàn).

#### 2. Biến đổi từ World sang Camera ($[R | t]$)
Để chuyển một điểm từ tọa độ thế giới $P_w = [X_w, Y_w, Z_w]^T$ sang tọa độ camera $P_c$:
$$P_c = R_{cw} \cdot P_w + t_{cw}$$

Trong đó:
- $R_{cw}$ (Rotation matrix $3 \\times 3$): Ma trận xoay từ World sang Camera.
- $t_{cw}$ (Translation vector $3 \\times 1$): Vị trí gốc tọa độ World nhìn từ Camera Frame.

#### 3. Chiếu lên mặt phẳng ảnh 2D qua Intrinsic Matrix $K$
$$p_{pixel} = \\begin{bmatrix} u \\\\ v \\\\ 1 \\end{bmatrix} \\sim \\frac{1}{Z_c} \\cdot K \\cdot P_c$$
$$K = \\begin{bmatrix} f_x & 0 & c_x \\\\ 0 & f_y & c_y \\\\ 0 & 0 & 1 \\end{bmatrix}$$

#### 4. Gợi ý hành động tiếp theo cho phiên làm việc của bạn:
1. **Kiểm tra ma trận nội suy $K$:** Đảm bảo $f_x, f_y, c_x, c_y$ đã được calibrate đúng.
2. **Triển khai hàm chiếu ngược (Back-projection):**
   \`\`\`python
   # Điểm 2D (u, v) cùng chiều sâu Zc -> Tọa độ camera Pc
   Xc = (u - cx) * Zc / fx
   Yc = (v - cy) * Zc / fy
   Pc = np.array([Xc, Yc, Zc])
   \`\`\`
3. Sau khi test xong bước này, bạn có thể chuyển trạng thái Issue sang **Solved** và tiếp tục phần PnP!`;
    }

    return `### 💡 Phân tích & Hướng dẫn xử lý Issue

Dựa vào ngữ cảnh phiên làm việc của bạn:

**1. Vấn đề đang giải quyết:**
${options.context ? "Hệ thống đã nhận diện được luồng công việc từ session trước và issue hiện tại." : "Đang phân tích issue..."}

**2. Hướng dẫn từng bước:**
- **Bước 1:** Xác định rõ input, output và điều kiện biên của bài toán.
- **Bước 2:** Viết test case nhỏ (unit test) để cô lập lỗi hoặc kiểm chứng logic.
- **Bước 3:** Log chi tiết các giá trị trung gian trước khi thực hiện bước tính toán chính.

**3. Ghi chú:**
Bạn có thể kết nối thêm **Gemini API Key**, **OpenAI API Key**, hoặc **Ollama** trong phần **Cài đặt (Settings)** để sử dụng các mô hình LLM trực tiếp theo thời gian thực!`;
  }
}
