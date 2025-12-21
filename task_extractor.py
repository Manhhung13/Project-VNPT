from gpt4all import GPT4All
import sys
import json

MODEL_PATH = r"C:\Users\HungT\AppData\Local\nomic.ai\GPT4All\Meta-Llama-3-8B-Instruct.Q4_0.gguf"
model = GPT4All(MODEL_PATH)

def clean_text(text: str) -> str:
    # Loại bỏ ký tự UTF-8 lỗi, emoji lạ...
    return text.encode("utf-8", "ignore").decode("utf-8", "ignore")

def extract_tasks(summary: str) -> str:
    summary = clean_text(summary).strip()

    prompt = f"""
Bạn là trợ lý quản lý dự án.

NHIỆM VỤ:
- Chỉ được tạo task từ THÔNG TIN CÓ TRONG SUMMARY bên dưới.
- KHÔNG ĐƯỢC BỊA THÊM tên người, công việc hoặc deadline mới.
- Với mỗi câu có cụm 'do X phụ trách' hoặc mô tả một nhiệm vụ, hãy tạo đúng 1 task.
- Nếu không có deadline rõ ràng thì để chuỗi rỗng "".

Trả về DUY NHẤT JSON với schema:
{{
  "tasks": [
    {{
      "nguoi_phu_trach": "string",
      "cong_viec": "string",
      "deadline": "string",
      "do_uu_tien": "low|medium|high",
      "ghi_chu": "string"
    }}
  ]
}}

SUMMARY:
\"\"\"{summary}\"\"\"
"""

    # Giảm randomness, giống kiểu “bắt buộc phải làm đúng”
    with model.chat_session():
        out = model.generate(
            prompt,
            max_tokens=512,   # đủ cho JSON, đỡ tốn thời gian
            temp=0.7,         # giảm sáng tạo, bám prompt hơn
            top_p=0.4,
            top_k=40,
            repeat_penalty=1.18
        )
    return out

if __name__ == "__main__":
    summary_text = sys.stdin.read()
    summary_text = clean_text(summary_text)
    result = extract_tasks(summary_text)
    print(result)
