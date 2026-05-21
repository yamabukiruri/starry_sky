import { useEffect, useRef } from 'react';
import p5 from 'p5';

export default function StarrySky() {
  const containerRef = useRef(null);

  useEffect(() => {
    const sketch = (p) => {
      const stars = [];
      const shootingStars = [];
      const clouds = [];
      const cursorSparkles = [];

      class Star {
        constructor(positionX, positionY) {
          this.positionX = positionX;
          this.positionY = positionY;
          this.baseSize = p.random(1, 3.5);
          this.currentSize = this.baseSize;
          this.twinklePhase = p.random(p.TWO_PI);
          this.twinkleSpeed = p.random(0.02, 0.06);
          this.color = p.random([
            [255, 255, 255],
            [255, 230, 240],
            [220, 230, 255],
            [255, 245, 200],
          ]);
          this.hasSparkleRays = p.random() < 0.08;
        }
        twinkle() {
          this.twinklePhase += this.twinkleSpeed;
          this.currentSize = this.baseSize + p.sin(this.twinklePhase) * 0.8;
        }
        show() {
          p.noStroke();
          const [red, green, blue] = this.color;

          p.fill(red, green, blue, 60);
          p.ellipse(this.positionX, this.positionY, this.currentSize * 4);
          p.fill(red, green, blue, 200);
          p.ellipse(this.positionX, this.positionY, this.currentSize);

          if (this.hasSparkleRays) {
            p.stroke(red, green, blue, 180);
            p.strokeWeight(0.6);
            const rayLength = this.currentSize * 3;
            p.line(this.positionX - rayLength, this.positionY, this.positionX + rayLength, this.positionY);
            p.line(this.positionX, this.positionY - rayLength, this.positionX, this.positionY + rayLength);
            p.noStroke();
          }
        }
      }

      class ShootingStar {
        constructor() {
          this.positionX = p.random(p.width * 0.2, p.width * 0.8);
          this.positionY = p.random(-20, p.height * 0.3);
          this.velocityX = p.random(4, 7);
          this.velocityY = p.random(2, 4);
          this.remainingLife = 255;
          this.trailPoints = [];
        }
        update() {
          this.trailPoints.push({ x: this.positionX, y: this.positionY });
          if (this.trailPoints.length > 18) {
            this.trailPoints.shift();
          }
          this.positionX += this.velocityX;
          this.positionY += this.velocityY;
          this.remainingLife -= 4;
        }
        show() {
          p.noFill();
          for (let trailIndex = 0; trailIndex < this.trailPoints.length; trailIndex++) {
            const trailAlpha = p.map(trailIndex, 0, this.trailPoints.length, 0, this.remainingLife);
            p.stroke(255, 230, 240, trailAlpha);
            p.strokeWeight(p.map(trailIndex, 0, this.trailPoints.length, 0.5, 2.5));
            if (trailIndex > 0) {
              const previousPoint = this.trailPoints[trailIndex - 1];
              const currentPoint = this.trailPoints[trailIndex];
              p.line(previousPoint.x, previousPoint.y, currentPoint.x, currentPoint.y);
            }
          }
          p.noStroke();
          p.fill(255, 255, 255, this.remainingLife);
          p.ellipse(this.positionX, this.positionY, 4);
        }
        isDone() {
          return this.remainingLife <= 0 || this.positionX > p.width || this.positionY > p.height;
        }
      }

      class CursorSparkle {
        constructor(positionX, positionY) {
          this.positionX = positionX;
          this.positionY = positionY;
          this.velocityX = p.random(-1.2, 1.2);
          this.velocityY = p.random(-1.8, -0.3);
          this.maxLife = p.random(40, 70);
          this.remainingLife = this.maxLife;
          this.particleSize = p.random(1.5, 3);
          this.rotation = p.random(p.TWO_PI);
          this.rotationSpeed = p.random(-0.08, 0.08);
          this.color = p.random([
            [255, 255, 255],
            [255, 220, 240],
            [255, 245, 200],
            [220, 230, 255],
          ]);
        }
        update() {
          this.positionX += this.velocityX;
          this.positionY += this.velocityY;
          this.velocityX *= 0.96;
          this.velocityY *= 0.96;
          this.velocityY += 0.04;
          this.rotation += this.rotationSpeed;
          this.remainingLife -= 1;
        }
        show() {
          const lifeRatio = this.remainingLife / this.maxLife;
          const alpha = lifeRatio * 255;
          const [red, green, blue] = this.color;

          p.push();
          p.translate(this.positionX, this.positionY);
          p.rotate(this.rotation);
          p.noStroke();

          p.fill(red, green, blue, alpha * 0.3);
          p.ellipse(0, 0, this.particleSize * 5);

          p.fill(red, green, blue, alpha);
          p.ellipse(0, 0, this.particleSize);

          p.stroke(red, green, blue, alpha);
          p.strokeWeight(0.8);
          const rayLength = this.particleSize * 3;
          p.line(-rayLength, 0, rayLength, 0);
          p.line(0, -rayLength, 0, rayLength);
          p.pop();
        }
        isDone() {
          return this.remainingLife <= 0;
        }
      }

      class Cloud {
        constructor(positionX, positionY) {
          this.positionX = positionX;
          this.positionY = positionY;
          this.driftSpeed = p.random(0.1, 0.3);
          this.cloudSize = p.random(80, 160);
          this.opacity = p.random(20, 45);
        }
        update() {
          this.positionX += this.driftSpeed;
          if (this.positionX - this.cloudSize > p.width) {
            this.positionX = -this.cloudSize;
            this.positionY = p.random(p.height * 0.3, p.height * 0.6);
          }
        }
        show() {
          p.noStroke();
          p.fill(200, 180, 220, this.opacity);
          p.ellipse(this.positionX, this.positionY, this.cloudSize, this.cloudSize * 0.5);
          p.ellipse(this.positionX + this.cloudSize * 0.3, this.positionY - 8, this.cloudSize * 0.7, this.cloudSize * 0.4);
          p.ellipse(this.positionX - this.cloudSize * 0.25, this.positionY + 5, this.cloudSize * 0.6, this.cloudSize * 0.35);
        }
      }

      const drawNightSky = () => {
        p.strokeWeight(1);
        for (let pixelY = 0; pixelY < p.height; pixelY++) {
          const verticalRatio = pixelY / p.height;
          const red = p.lerp(20, 60, verticalRatio);
          const green = p.lerp(15, 35, verticalRatio);
          const blue = p.lerp(55, 95, verticalRatio);
          p.stroke(red, green, blue);
          p.line(0, pixelY, p.width, pixelY);
        }
      };

      const drawMoon = (centerX, centerY) => {
        p.noStroke();
        for (let glowSize = 60; glowSize > 0; glowSize -= 4) {
          p.fill(255, 245, 200, p.map(glowSize, 60, 0, 0, 25));
          p.ellipse(centerX, centerY, glowSize * 2);
        }
        p.fill(255, 250, 220);
        p.ellipse(centerX, centerY, 70);

        p.fill(245, 235, 195);
        p.ellipse(centerX - 12, centerY - 8, 12);
        p.ellipse(centerX + 10, centerY + 5, 8);
        p.ellipse(centerX - 5, centerY + 12, 6);
      };

      p.setup = () => {
        p.createCanvas(p.windowWidth, p.windowHeight);
        for (let starIndex = 0; starIndex < 180; starIndex++) {
          stars.push(new Star(p.random(p.width), p.random(p.height * 0.85)));
        }
        for (let cloudIndex = 0; cloudIndex < 4; cloudIndex++) {
          clouds.push(new Cloud(p.random(p.width), p.random(p.height * 0.3, p.height * 0.6)));
        }
      };

      p.draw = () => {
        drawNightSky();

        for (const cloud of clouds) {
          cloud.update();
          cloud.show();
        }

        for (const star of stars) {
          star.twinkle();
          star.show();
        }

        if (p.random() < 0.008) {
          shootingStars.push(new ShootingStar());
        }
        for (let shootingStarIndex = shootingStars.length - 1; shootingStarIndex >= 0; shootingStarIndex--) {
          shootingStars[shootingStarIndex].update();
          shootingStars[shootingStarIndex].show();
          if (shootingStars[shootingStarIndex].isDone()) {
            shootingStars.splice(shootingStarIndex, 1);
          }
        }

        drawMoon(p.width - 140, 130);

        for (let sparkleSpawnIndex = 0; sparkleSpawnIndex < 2; sparkleSpawnIndex++) {
          cursorSparkles.push(
            new CursorSparkle(
              p.mouseX + p.random(-6, 6),
              p.mouseY + p.random(-6, 6)
            )
          );
        }
        for (let sparkleIndex = cursorSparkles.length - 1; sparkleIndex >= 0; sparkleIndex--) {
          cursorSparkles[sparkleIndex].update();
          cursorSparkles[sparkleIndex].show();
          if (cursorSparkles[sparkleIndex].isDone()) {
            cursorSparkles.splice(sparkleIndex, 1);
          }
        }
      };

      p.mousePressed = () => {
        for (let newStarIndex = 0; newStarIndex < 8; newStarIndex++) {
          const newStar = new Star(
            p.mouseX + p.random(-20, 20),
            p.mouseY + p.random(-20, 20)
          );
          newStar.baseSize = p.random(1.5, 3);
          stars.push(newStar);
        }
      };

      p.windowResized = () => {
        p.resizeCanvas(p.windowWidth, p.windowHeight);
      };
    };

    const container = containerRef.current;
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    const instance = new p5(sketch, container);
    return () => {
      instance.remove();
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
    };
  }, []);

  return (
    <>
      <div ref={containerRef} className="starry-sky-canvas" />
    </>
  );
}
