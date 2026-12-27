/**
 * Generates clean EU-editorial sample model photo & ready-to-try Shopee garments
 * so users can test the fitting room instantly before uploading their own images.
 */
export function createDemoModelDataUrl() {
  const c = document.createElement('canvas');
  c.width = 720;
  c.height = 920;
  const ctx = c.getContext('2d');

  // Minimalist studio backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, 920);
  bg.addColorStop(0, '#ebe7e0');
  bg.addColorStop(0.7, '#ded8ce');
  bg.addColorStop(1, '#cfc7bb');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 720, 920);

  // Subtle floor shadow
  const sh = ctx.createRadialGradient(360, 860, 20, 360, 860, 220);
  sh.addColorStop(0, 'rgba(30,26,22,0.22)');
  sh.addColorStop(1, 'rgba(30,26,22,0)');
  ctx.fillStyle = sh;
  ctx.fillRect(100, 780, 520, 140);

  // Stylized studio mannequin / person proportions (centered shoulders at y~295)
  // Legs / trousers
  ctx.fillStyle = '#31363f';
  ctx.beginPath();
  ctx.moveTo(272, 575);
  ctx.lineTo(448, 575);
  ctx.lineTo(465, 865);
  ctx.lineTo(378, 865);
  ctx.lineTo(360, 650);
  ctx.lineTo(342, 865);
  ctx.lineTo(255, 865);
  ctx.closePath();
  ctx.fill();

  // Shoes
  ctx.fillStyle = '#1b1a18';
  ctx.beginPath();
  ctx.ellipse(295, 875, 42, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(425, 875, 42, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Arms (skin tone)
  ctx.fillStyle = '#d9b399';
  ctx.beginPath();
  ctx.roundRect(184, 300, 56, 260, 28);
  ctx.roundRect(480, 300, 56, 260, 28);
  ctx.fill();

  // Base neutral white tank/tee
  ctx.fillStyle = '#f5f2ed';
  ctx.beginPath();
  ctx.moveTo(232, 290);
  ctx.quadraticCurveTo(360, 265, 488, 290);
  ctx.lineTo(462, 585);
  ctx.lineTo(258, 585);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = '#d4ab90';
  ctx.fillRect(326, 215, 68, 72);

  // Head
  ctx.fillStyle = '#dfb89d';
  ctx.beginPath();
  ctx.ellipse(360, 165, 58, 74, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = '#241e1a';
  ctx.beginPath();
  ctx.arc(360, 148, 60, Math.PI * 0.92, Math.PI * 2.08);
  ctx.fill();

  // Minimalist editorial facial cues
  ctx.fillStyle = '#40332b';
  ctx.beginPath();
  ctx.arc(340, 165, 4, 0, Math.PI * 2);
  ctx.arc(380, 165, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9e6b60';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(360, 188, 12, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Subtle shoulder guide label (light watermark)
  ctx.fillStyle = 'rgba(26,25,23,0.22)';
  ctx.font = '600 13px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NGƯỜI MẪU THỬ SẴN · TẢI ẢNH CỦA BẠN ĐỂ THỬ CHÍNH XÁC HƠN', 360, 902);

  return c.toDataURL('image/png');
}

function drawGarmentDataUrl(drawFn) {
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 500;
  const ctx = c.getContext('2d');
  drawFn(ctx, 480, 500);
  return c.toDataURL('image/png');
}

export function createSampleWardrobe() {
  const bomberImg = drawGarmentDataUrl((ctx) => {
    // Sleeves
    ctx.fillStyle = '#1f2b3a';
    ctx.beginPath();
    ctx.moveTo(105, 65);
    ctx.lineTo(20, 175);
    ctx.lineTo(42, 345);
    ctx.lineTo(108, 338);
    ctx.lineTo(128, 180);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(375, 65);
    ctx.lineTo(460, 175);
    ctx.lineTo(438, 345);
    ctx.lineTo(372, 338);
    ctx.lineTo(352, 180);
    ctx.closePath();
    ctx.fill();

    // Body
    const g = ctx.createLinearGradient(100, 40, 380, 420);
    g.addColorStop(0, '#2a394c');
    g.addColorStop(1, '#18222e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(108, 60);
    ctx.quadraticCurveTo(240, 38, 372, 60);
    ctx.lineTo(362, 415);
    ctx.lineTo(118, 415);
    ctx.closePath();
    ctx.fill();

    // Collar & hem rib
    ctx.fillStyle = '#111820';
    ctx.fillRect(118, 392, 244, 28);
    ctx.beginPath();
    ctx.ellipse(240, 62, 62, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Zipper
    ctx.strokeStyle = '#c9a97e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(240, 82);
    ctx.lineTo(240, 415);
    ctx.stroke();

    // Pockets
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(148, 290);
    ctx.lineTo(175, 345);
    ctx.moveTo(332, 290);
    ctx.lineTo(305, 345);
    ctx.stroke();
  });

  const teeImg = drawGarmentDataUrl((ctx) => {
    ctx.fillStyle = '#edeae4';
    ctx.strokeStyle = '#d4cfc6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(155, 58);
    ctx.quadraticCurveTo(240, 96, 325, 58);
    ctx.lineTo(445, 130);
    ctx.lineTo(410, 215);
    ctx.lineTo(352, 185);
    ctx.lineTo(352, 430);
    ctx.lineTo(128, 430);
    ctx.lineTo(128, 185);
    ctx.lineTo(70, 215);
    ctx.lineTo(35, 130);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#252320';
    ctx.font = '700 26px Playfair Display, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ATELIER', 240, 200);
    ctx.font = '500 11px Inter, sans-serif';
    ctx.fillText('LIMITED EDITION', 240, 222);
  });

  const hoodieImg = drawGarmentDataUrl((ctx) => {
    ctx.fillStyle = '#2d4b3f';
    // Sleeves
    ctx.beginPath();
    ctx.moveTo(108, 95);
    ctx.lineTo(24, 215);
    ctx.lineTo(48, 378);
    ctx.lineTo(112, 368);
    ctx.lineTo(132, 210);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(372, 95);
    ctx.lineTo(456, 215);
    ctx.lineTo(432, 378);
    ctx.lineTo(368, 368);
    ctx.lineTo(348, 210);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.beginPath();
    ctx.moveTo(108, 86);
    ctx.lineTo(372, 86);
    ctx.lineTo(362, 425);
    ctx.lineTo(118, 425);
    ctx.closePath();
    ctx.fill();

    // Hood
    ctx.fillStyle = '#243d33';
    ctx.beginPath();
    ctx.ellipse(240, 74, 92, 46, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Kangaroo pocket
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(155, 290);
    ctx.lineTo(325, 290);
    ctx.lineTo(340, 360);
    ctx.lineTo(140, 360);
    ctx.closePath();
    ctx.stroke();

    // Drawstrings
    ctx.strokeStyle = '#efe9df';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(216, 86);
    ctx.lineTo(212, 165);
    ctx.moveTo(264, 86);
    ctx.lineTo(268, 165);
    ctx.stroke();
  });

  const shirtImg = drawGarmentDataUrl((ctx) => {
    ctx.fillStyle = '#dce6ef';
    ctx.strokeStyle = '#b9c9d8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(145, 58);
    ctx.lineTo(335, 58);
    ctx.lineTo(450, 145);
    ctx.lineTo(422, 365);
    ctx.lineTo(362, 355);
    ctx.lineTo(350, 185);
    ctx.lineTo(348, 430);
    ctx.lineTo(132, 430);
    ctx.lineTo(130, 185);
    ctx.lineTo(118, 355);
    ctx.lineTo(58, 365);
    ctx.lineTo(30, 145);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Collar
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(175, 54);
    ctx.lineTo(240, 118);
    ctx.lineTo(192, 134);
    ctx.closePath();
    ctx.moveTo(305, 54);
    ctx.lineTo(240, 118);
    ctx.lineTo(288, 134);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Buttons
    ctx.fillStyle = '#8b9eb0';
    for (let y = 148; y < 400; y += 44) {
      ctx.beginPath();
      ctx.arc(240, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  return [
    {
      id: 'sample-bomber',
      name: 'Áo khoác Bomber Navy',
      url: 'https://shopee.vn',
      priceBank: 289000,
      priceCod: 329000,
      verdict: 'buy',
      src: bomberImg,
      defaultScale: 108
    },
    {
      id: 'sample-tee',
      name: 'Áo thun Atelier Kem',
      url: 'https://shopee.vn',
      priceBank: 129000,
      priceCod: 159000,
      verdict: 'maybe',
      src: teeImg,
      defaultScale: 102
    },
    {
      id: 'sample-hoodie',
      name: 'Hoodie Rêu Streetwear',
      url: 'https://shopee.vn',
      priceBank: 215000,
      priceCod: 249000,
      verdict: 'buy',
      src: hoodieImg,
      defaultScale: 112
    },
    {
      id: 'sample-shirt',
      name: 'Sơ mi Oxford Xanh Pastel',
      url: 'https://shopee.vn',
      priceBank: 169000,
      priceCod: 199000,
      verdict: 'maybe',
      src: shirtImg,
      defaultScale: 106
    }
  ];
}
