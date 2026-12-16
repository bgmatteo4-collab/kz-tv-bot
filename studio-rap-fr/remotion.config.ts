import {Config} from '@remotion/cli/config';

// Format TikTok : 1080 x 1920, H.264, qualité élevée.
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(16);
Config.setPixelFormat('yuv420p');
