/**
 * 把 core 产出的绘制指令翻译成 Canvas 调用
 *
 * core 只管「画什么」（RenderOp 数组），这里管「怎么画」。
 * 小程序 Canvas 2D 和标准 Canvas API 一致，所以这段代码不需要任何适配层。
 */
function drawOps(ctx, rendered) {
  if (!ctx || !rendered) return;
  const r = rendered;

  ctx.clearRect(0, 0, r.width, r.height);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, r.width, r.height);

  for (const op of r.ops) {
    ctx.strokeStyle = op.color;
    ctx.fillStyle = op.color;
    ctx.lineWidth = op.width || 1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (op.t) {
      case 'line':
        ctx.beginPath();
        ctx.moveTo(op.x1, op.y1);
        ctx.lineTo(op.x2, op.y2);
        ctx.stroke();
        break;

      case 'poly':
        ctx.beginPath();
        ctx.moveTo(op.pts[0][0], op.pts[0][1]);
        for (let i = 1; i < op.pts.length; i++) ctx.lineTo(op.pts[i][0], op.pts[i][1]);
        if (op.closed) ctx.closePath();
        if (op.fill) ctx.fill();
        ctx.stroke();
        break;

      case 'circle':
        ctx.beginPath();
        ctx.arc(op.cx, op.cy, op.r, 0, Math.PI * 2);
        if (op.fill) ctx.fill();
        else ctx.stroke();
        break;

      case 'rect':
        if (op.fill) ctx.fillRect(op.x, op.y, op.w, op.h);
        else ctx.strokeRect(op.x, op.y, op.w, op.h);
        break;

      case 'text':
        // 不用 -apple-system：小程序 canvas 解析不了时会静默保留上一个字体，
        // 字宽字高全对不上，看起来就是「糊的」。sans-serif 在 iOS/Android 都能落到系统中文字体。
        ctx.font = `${op.size}px sans-serif`;
        ctx.textAlign = op.align === 'right' ? 'right' : op.align === 'left' ? 'left' : 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(op.text, op.x, op.y);
        break;

      default:
        break;
    }
  }
}

/** 初始化一个 canvas 节点，按 dpr 放大保证清晰，返回 ctx */
function setupCanvas(node, rendered, dpr) {
  node.width = rendered.width * dpr;
  node.height = rendered.height * dpr;
  const ctx = node.getContext('2d');
  // 用 setTransform 而不是 scale：scale 是累加的，页面重绘或节点复用时
  // 会再放大一次，文字和线条变成 2× 尺寸被裁掉一半，看起来就是「糊的」。
  // setTransform 每次都把变换矩阵重置成同一个值，重复调用也安全。
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

module.exports = { drawOps, setupCanvas };
