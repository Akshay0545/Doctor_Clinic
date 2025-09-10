import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Square, 
  Circle, 
  ArrowRight, 
  Pen, 
  Save, 
  Trash2 
} from 'lucide-react';

const AnnotationCanvas = ({ imageUrl, onSave, initialAnnotations = null }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState('rectangle');
  const [shapes, setShapes] = useState([]);
  const [currentShape, setCurrentShape] = useState(null);
  const [startPoint, setStartPoint] = useState(null);
  const [image, setImage] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);

  useEffect(() => {
    if (initialAnnotations) {
      setShapes(initialAnnotations.shapes || []);
      setAdminNotes(initialAnnotations.adminNotes || '');
    }
  }, [initialAnnotations]);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setImage(img);
      drawCanvas();
    };
    img.src = imageUrl;
  }, [imageUrl]);

  useEffect(() => {
    drawCanvas();
  }, [shapes, image]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext('2d');
    canvas.width = image.width;
    canvas.height = image.height;

    // Draw the image
    ctx.drawImage(image, 0, 0);

    // Draw all shapes
    shapes.forEach(shape => {
      drawShape(ctx, shape);
    });

    // Draw current shape being drawn
    if (currentShape) {
      drawShape(ctx, currentShape);
    }
  };

  const drawShape = (ctx, shape) => {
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
  };

  const drawArrow = (ctx, arrow) => {
    const { x1, y1, x2, y2, headLength = 20 } = arrow;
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

  const getMousePos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleMouseDown = (e) => {
    if (currentTool === 'freehand') {
      setIsDrawing(true);
      const point = getMousePos(e);
      setCurrentShape({
        type: 'freehand',
        points: [point],
        color: '#ff0000',
        lineWidth: 2
      });
    } else {
      const point = getMousePos(e);
      setStartPoint(point);
      setIsDrawing(true);
    }
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;

    const point = getMousePos(e);

    if (currentTool === 'freehand') {
      setCurrentShape(prev => ({
        ...prev,
        points: [...prev.points, point]
      }));
    } else if (startPoint) {
      let newShape = null;

      switch (currentTool) {
        case 'rectangle':
          newShape = {
            type: 'rectangle',
            x: Math.min(startPoint.x, point.x),
            y: Math.min(startPoint.y, point.y),
            width: Math.abs(point.x - startPoint.x),
            height: Math.abs(point.y - startPoint.y),
            color: '#ff0000',
            fill: false,
            lineWidth: 2
          };
          break;

        case 'circle':
          const radius = Math.sqrt(
            Math.pow(point.x - startPoint.x, 2) + Math.pow(point.y - startPoint.y, 2)
          );
          newShape = {
            type: 'circle',
            x: startPoint.x,
            y: startPoint.y,
            radius: radius,
            color: '#ff0000',
            fill: false,
            lineWidth: 2
          };
          break;

        case 'arrow':
          newShape = {
            type: 'arrow',
            x1: startPoint.x,
            y1: startPoint.y,
            x2: point.x,
            y2: point.y,
            color: '#ff0000',
            lineWidth: 2
          };
          break;
      }

      setCurrentShape(newShape);
    }
  };

  const handleMouseUp = () => {
    if (isDrawing && currentShape) {
      setShapes(prev => [...prev, currentShape]);
      setCurrentShape(null);
    }
    setIsDrawing(false);
    setStartPoint(null);
  };

  const clearCanvas = () => {
    setShapes([]);
    setCurrentShape(null);
  };

  const handleSave = () => {
    setSaveDialogOpen(true);
  };

  const confirmSave = () => {
    const annotations = {
      shapes: shapes,
      adminNotes: adminNotes
    };
    onSave(annotations);
    setSaveDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Annotation Tools</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={currentTool === 'rectangle' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentTool('rectangle')}
              className="flex items-center space-x-2"
            >
              <Square className="h-4 w-4" />
              <span>Rectangle</span>
            </Button>
            <Button
              variant={currentTool === 'circle' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentTool('circle')}
              className="flex items-center space-x-2"
            >
              <Circle className="h-4 w-4" />
              <span>Circle</span>
            </Button>
            <Button
              variant={currentTool === 'arrow' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentTool('arrow')}
              className="flex items-center space-x-2"
            >
              <ArrowRight className="h-4 w-4" />
              <span>Arrow</span>
            </Button>
            <Button
              variant={currentTool === 'freehand' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentTool('freehand')}
              className="flex items-center space-x-2"
            >
              <Pen className="h-4 w-4" />
              <span>Freehand</span>
            </Button>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={clearCanvas}
              className="flex items-center space-x-2 text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear All</span>
            </Button>
            <Button
              onClick={handleSave}
              size="sm"
              className="flex items-center space-x-2"
            >
              <Save className="h-4 w-4" />
              <span>Save Annotations</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              className="border border-gray-300 rounded-lg shadow-sm"
              style={{
                cursor: isDrawing ? 'crosshair' : 'default',
                maxWidth: '100%',
                height: 'auto'
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Dialog */}
      {saveDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Save Annotations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="adminNotes">Admin Notes</Label>
                <textarea
                  id="adminNotes"
                  className="w-full min-h-[100px] p-3 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add any notes or observations about the dental screening..."
                />
              </div>
            </CardContent>
            <div className="flex justify-end space-x-2 p-6 pt-0">
              <Button
                variant="outline"
                onClick={() => setSaveDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={confirmSave}>
                Save
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AnnotationCanvas;
