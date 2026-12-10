const SceneRenderer = (() => {
  function drawLuna(ctx, x, groundY, scale, anim) {
    ctx.save();
    ctx.translate(x, groundY + anim.bobY);
    ctx.scale(anim.facing * scale, scale);

    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 4 - anim.bobY, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const drawLeg = (hipX, phase) => {
      const swing = Math.sin(phase) * 0.42 * anim.walkBlend;
      const kneeBend = Math.max(0, Math.sin(phase - 0.5)) * 0.55 * anim.walkBlend + anim.jumpBend;

      ctx.save();
      ctx.translate(hipX, -38);
      ctx.rotate(swing);

      ctx.strokeStyle = "#d9c2b8";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 18);
      ctx.stroke();

      ctx.translate(0, 18);
      ctx.rotate(kneeBend);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 18);
      ctx.stroke();

      ctx.fillStyle = "#5c4338";
      ctx.beginPath();
      ctx.ellipse(3, 19, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    drawLeg(-10, anim.walkPhase + Math.PI);
    drawLeg(10, anim.walkPhase);

    ctx.fillStyle = "#161922";
    ctx.beginPath();
    ctx.roundRect(-34, -155, 68, 72, 22);
    ctx.fill();

    const hemWave = Math.sin(anim.time * 2.4) * 2.5;
    ctx.fillStyle = anim.act === 2 ? "#263142" : "#495668";
    ctx.strokeStyle = "#242c38";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, -96);
    ctx.lineTo(20, -96);
    ctx.lineTo(30 + hemWave, -26);
    ctx.lineTo(20, -33);
    ctx.lineTo(10, -24);
    ctx.lineTo(0, -32);
    ctx.lineTo(-10, -24);
    ctx.lineTo(-20, -33);
    ctx.lineTo(-30 + hemWave, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#8a6d4b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-21, -74);
    ctx.quadraticCurveTo(0, -70, 21, -74);
    ctx.moveTo(-4, -72);
    ctx.lineTo(-9, -56);
    ctx.moveTo(2, -72);
    ctx.lineTo(6, -54);
    ctx.stroke();

    const drawArm = (shoulderX, phase, isFront) => {
      const armSwing = Math.sin(phase) * 0.45 * anim.walkBlend;
      const reachAngle = isFront ? anim.interactAngle : 0;
      const attackAngle = isFront ? anim.attackAngle : 0;

      ctx.save();
      ctx.translate(shoulderX, -91);
      ctx.rotate(armSwing + reachAngle + attackAngle);

      ctx.fillStyle = anim.act === 2 ? "#263142" : "#495668";
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(5, 0);
      ctx.lineTo(8, 17);
      ctx.lineTo(-8, 17);
      ctx.closePath();
      ctx.fill();

      ctx.translate(0, 17);
      ctx.rotate(-0.18 - Math.abs(armSwing) * 0.35 + (isFront ? anim.attackAngle * 0.5 : 0));
      ctx.strokeStyle = "#e3cec4";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 18);
      ctx.stroke();

      ctx.fillStyle = "#e3cec4";
      ctx.beginPath();
      ctx.arc(0, 20, 3.8, 0, Math.PI * 2);
      ctx.fill();

      if (isFront && anim.act === 2) {
        ctx.strokeStyle = "#cfd9e8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 20);
        ctx.lineTo(26, 26);
        ctx.stroke();
      }

      ctx.restore();
    };

    drawArm(-22, anim.walkPhase, false);
    drawArm(22, anim.walkPhase + Math.PI, true);

    ctx.save();
    ctx.translate(0, -124);

    ctx.fillStyle = "#ebd8cf";
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(110, 95, 118, 0.22)";
    ctx.beginPath();
    ctx.ellipse(-11, 7, 6, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(11, 7, 6, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const blinkH = anim.blinking ? 1 : 6.5;
    [-11, 11].forEach((ex) => {
      ctx.fillStyle = "#1b2432";
      ctx.beginPath();
      ctx.ellipse(ex, 1, 5.5, blinkH, 0, 0, Math.PI * 2);
      ctx.fill();

      if (!anim.blinking) {
        ctx.fillStyle = "#7ea4c9";
        ctx.beginPath();
        ctx.arc(ex - 1.5, -1, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.strokeStyle = "#161922";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-17, -7);
    ctx.lineTo(-6, -5);
    ctx.moveTo(17, -7);
    ctx.lineTo(6, -5);
    ctx.stroke();

    ctx.strokeStyle = "#6e4b4b";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4, 14);
    ctx.quadraticCurveTo(0, 12.2, 4, 14);
    ctx.stroke();

    ctx.fillStyle = "#161922";
    ctx.beginPath();
    ctx.arc(0, -4, 29, Math.PI, 0);
    ctx.lineTo(29, 18);
    ctx.lineTo(22, 6);
    ctx.lineTo(18, -5);
    ctx.lineTo(10, 2);
    ctx.lineTo(3, -6);
    ctx.lineTo(-4, 3);
    ctx.lineTo(-12, -5);
    ctx.lineTo(-20, 4);
    ctx.lineTo(-28, 18);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  function drawBackground(ctx, w, h, sceneData, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, sceneData.skyTop || "#090d16");
    grad.addColorStop(0.68, sceneData.skyBottom || "#162033");
    grad.addColorStop(1, "#0b0f17");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const moonX = w * 0.72;
    const moonY = h * 0.22;
    const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 130);
    halo.addColorStop(0, "rgba(215, 232, 255, 0.35)");
    halo.addColorStop(1, "rgba(215, 232, 255, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#dce8fa";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0e131e";
    ctx.fillRect(w * 0.54, h * 0.18, 28, h * 0.58);
    ctx.fillRect(w * 0.1, h * 0.28, 18, h * 0.48);

    const groundY = h * 0.76;
    ctx.fillStyle = "#101622";
    ctx.fillRect(0, groundY, w, h - groundY);

    ctx.strokeStyle = "rgba(130, 160, 205, 0.16)";
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    const gateX = w * 0.84;
    ctx.strokeStyle = "#333d4f";
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const bx = gateX + i * 11;
      ctx.beginPath();
      ctx.moveTo(bx, groundY);
      ctx.lineTo(bx, groundY - 125);
      ctx.stroke();
    }

    for (let i = 0; i < 14; i++) {
      const fx = ((i * 97 + time * 14) % w);
      const fy = h * 0.35 + Math.sin(time * 1.4 + i) * 65 + (i % 4) * 35;
      ctx.fillStyle = i % 3 === 0 ? "rgba(240, 200, 110, 0.65)" : "rgba(165, 205, 255, 0.45)";
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHotspots(ctx, w, h, hotspots, time) {
    const groundY = h * 0.76;
    hotspots.forEach((spot) => {
      const sx = w * spot.x;
      const sy = groundY - 22;
      const pulse = 1 + Math.sin(time * 3.5) * 0.18;

      const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 36 * pulse);
      glow.addColorStop(0, "rgba(235, 195, 115, 0.48)");
      glow.addColorStop(1, "rgba(235, 195, 115, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, 36 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#e8c474";
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();

      ctx.font = "600 12px sans-serif";
      const textW = ctx.measureText(spot.label).width + 18;
      ctx.fillStyle = "rgba(13, 18, 28, 0.85)";
      ctx.strokeStyle = "rgba(224, 185, 107, 0.6)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(sx - textW / 2, sy - 42, textW, 24, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f2e6c9";
      ctx.textAlign = "center";
      ctx.fillText(spot.label, sx, sy - 26);
    });
  }

  return { drawLuna, drawBackground, drawHotspots };
})();
        
