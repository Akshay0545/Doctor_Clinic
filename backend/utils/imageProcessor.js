const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');

const processAnnotatedImage = async (originalImagePath, annotations, outputPath) => {
  try {
    // Load the original image
    const image = await loadImage(originalImagePath);
    
    // Create canvas with same dimensions as original image
    const canvas = createCanvas(image.width, image.height);
    const ctx = canvas.getContext('2d');
    
    // Draw the original image
    ctx.drawImage(image, 0, 0);
    
    // Draw annotations
    if (annotations && annotations.shapes) {
      annotations.shapes.forEach(shape => {
        ctx.strokeStyle = shape.color || '#ff0000';
        ctx.fillStyle = shape.fillColor || 'rgba(255, 0, 0, 0.2)';
        ctx.lineWidth = shape.lineWidth || 2;
        
        switch (shape.type) {
          case 'rectangle':
            if (shape.fill) {
              ctx.fillRect(shape.x, shape.y, shape.width, shape.height);
            }
            ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
            break;
            
          case 'circle':
            ctx.beginPath();
            ctx.arc(shape.x, shape.y, shape.radius, 0, 2 * Math.PI);
            if (shape.fill) {
              ctx.fill();
            }
            ctx.stroke();
            break;
            
          case 'arrow':
            drawArrow(ctx, shape);
            break;
            
          case 'freehand':
            if (shape.points && shape.points.length > 1) {
              ctx.beginPath();
              ctx.moveTo(shape.points[0].x, shape.points[0].y);
              for (let i = 1; i < shape.points.length; i++) {
                ctx.lineTo(shape.points[i].x, shape.points[i].y);
              }
              ctx.stroke();
            }
            break;
        }
      });
    }
    
    // Save the annotated image
    const buffer = canvas.toBuffer('image/jpeg', { quality: 0.9 });
    fs.writeFileSync(outputPath, buffer);
    
    return outputPath;
  } catch (error) {
    console.error('Image processing error:', error);
    throw error;
  }
};

const drawArrow = (ctx, arrow) => {
  const { x1, y1, x2, y2, headLength = 20 } = arrow;
  
  // Calculate arrow direction
  const angle = Math.atan2(y2 - y1, x2 - x1);
  
  // Draw main line
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  
  // Draw arrow head
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - headLength * Math.cos(angle - Math.PI / 6),
    y2 - headLength * Math.sin(angle - Math.PI / 6)
  );
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - headLength * Math.cos(angle + Math.PI / 6),
    y2 - headLength * Math.sin(angle + Math.PI / 6)
  );
  ctx.stroke();
};

module.exports = { processAnnotatedImage };
