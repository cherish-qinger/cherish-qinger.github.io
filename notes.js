// The bilingual text and language preferences are set by main.js.
if (chinese) {
  for (const img of document.querySelectorAll("[data-zh-alt]")) img.alt = img.dataset.zhAlt;
}
const frames = document.querySelectorAll(".steps button");
for (const frame of frames) {
  frame.addEventListener("click", () => {
    frames.forEach(item => item.setAttribute("aria-pressed", String(item === frame)));
    document.querySelector(".step-readout").textContent = label(frame.dataset.info, frame.dataset.infoZh);
  });
}

// FocusNav, Table 2. Each of the six settings has 20 trials per policy.
const setting = document.querySelector("#setting");
if (setting) {
  const groups = [
    [50, 50, 60, 45, 65, 45], // FocusNav
    [35, 30, 45, 15, 45, 25], // Dynam3D
    [30, 25, 45, 30, 40, 20]  // monoVLN
  ];
  function compare() {
    const i = setting.selectedIndex - 1;
    const total = i < 0 ? 120 : 20;
    document.querySelectorAll("#rates > div").forEach((row, method) => {
      const scores = groups[method];
      const rate = i < 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : scores[i];
      row.querySelector("i").style.setProperty("--rate", rate + "%");
      row.querySelector("b").textContent = rate.toFixed(1) + "%";
      if (method === 0) {
        const count = Math.round(rate * total / 100);
        document.querySelector("#trials").textContent = label(
          `FocusNav succeeded in ${count} of ${total} trials.`,
          `FocusNav 成功完成了 ${total} 次任务中的 ${count} 次。`
        );
      }
    });
  }
  setting.addEventListener("change", compare);
  compare();
}

// A toy sampling example, independent of the learned DASH-VLN selector.
const slider = document.querySelector("#door");
if (slider) {
  const sampled = [4, 8, 12, 16, 20, 24, 28];
  const tracks = document.querySelectorAll(".film");
  for (const track of tracks) {
    for (let n = 1; n <= slider.max; n++) track.append(document.createElement("i"));
  }
  function sample() {
    const door = Number(slider.value);
    const closest = sampled.reduce((a,b) => Math.abs(a-door) <= Math.abs(b-door) ? a : b);
    const hit = closest === door;
    document.querySelector("output").textContent = door + " / " + slider.max;
    document.querySelector("#hit").textContent = hit ? label("Captured", "拍到了门口") : label("Missed", "漏掉了门口");
    const example = sampled.map(n => n === closest ? door : n);
    tracks.forEach((track,i) => {
      const kept = i === 0 ? sampled : example;
      Array.from(track.children).forEach((frame,index) => {
        frame.classList.toggle("kept", kept.includes(index + 1));
        frame.classList.toggle("door", door === index + 1);
      });
    });
    document.querySelector("#analysis").textContent = hit
      ? label(`Frame ${door} lands on a sampling point. Move it one frame earlier to see why timing matters.`,
              `第 ${door} 帧正好落在采样点上。把门口往前移一帧，看看会发生什么。`)
      : label(`Frame ${door} slips through. Replacing frame ${closest} with frame ${door} keeps the doorway without increasing the budget.`,
              `第 ${door} 帧被跳过了。把第 ${closest} 帧换成第 ${door} 帧，就能保留门口，仍然只用 7 帧。`);
  }
  slider.addEventListener("input", sample);
  sample();
}
