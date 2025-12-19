function parseDateVN(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split("/");
  if (parts.length !== 2) return null;
  const day = parts[0].padStart(2, "0");
  const month = parts[1].padStart(2, "0");
  const year = new Date().getFullYear();
  return `${year}-${month}-${day}`; // YYYY-MM-DD
}

function extractTasks(summary) {
  const tasks = [];
  const sentences = summary.split(".");

  sentences.forEach(sentence => {
    const s = sentence.trim();
    if (!s) return;

  const ACTION_KEYWORDS = [
  "chuẩn bị",
  "gửi",
  "hoàn thành",
  "cần",
  "đề nghị",
  "yêu cầu",
  "hỗ trợ",
  "khắc phục",
  "tối ưu",
  "chỉnh sửa",
  "báo cáo",
  "cập nhật"
];

    if (ACTION_KEYWORDS.some(k => s.includes(k))) {
      const assigneeMatch = s.match(/Anh\s\w+|Chị\s\w+/);
      const dateMatch = s.match(/\d{1,2}\/\d{1,2}/);

      tasks.push({
        task_name: s,
        assignee: assigneeMatch ? assigneeMatch[0] : "Unassigned",
        deadline: parseDateVN(dateMatch ? dateMatch[0] : null),
        status: "todo"
      });
    }
  });

  return tasks;
}

module.exports = extractTasks;
