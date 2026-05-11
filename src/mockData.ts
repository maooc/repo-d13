import { ImageData } from './types';

export const mockImageData: ImageData = {
  id: 'img_001',
  url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20busy%20urban%20street%20scene%20with%20cars%20pedestrians%20traffic%20lights%20and%20buildings%20photorealistic%20high%20quality&image_size=landscape_16_9',
  width: 1280,
  height: 720,
  annotations: [
    {
      id: 'ann_001',
      label: '汽车',
      confidence: 0.95,
      annotationData: {
        type: 'rectangle',
        x: 150,
        y: 400,
        width: 200,
        height: 120,
      },
    },
    {
      id: 'ann_002',
      label: '行人',
      confidence: 0.88,
      annotationData: {
        type: 'rectangle',
        x: 450,
        y: 450,
        width: 60,
        height: 150,
      },
    },
    {
      id: 'ann_003',
      label: '交通灯',
      confidence: 0.92,
      annotationData: {
        type: 'point',
        x: 600,
        y: 150,
      },
    },
    {
      id: 'ann_004',
      label: '建筑物',
      confidence: 0.97,
      annotationData: {
        type: 'rectangle',
        x: 800,
        y: 100,
        width: 300,
        height: 400,
      },
    },
    {
      id: 'ann_005',
      label: '行人',
      confidence: 0.75,
      annotationData: {
        type: 'rectangle',
        x: 550,
        y: 480,
        width: 55,
        height: 140,
      },
    },
    {
      id: 'ann_006',
      label: '交通标志',
      confidence: 0.85,
      annotationData: {
        type: 'point',
        x: 300,
        y: 200,
      },
    },
    {
      id: 'ann_007',
      label: '汽车',
      confidence: 0.90,
      annotationData: {
        type: 'rectangle',
        x: 950,
        y: 450,
        width: 180,
        height: 110,
      },
    },
    {
      id: 'ann_008',
      label: '行人',
      confidence: 0.82,
      annotationData: {
        type: 'point',
        x: 200,
        y: 500,
      },
    },
  ],
};
