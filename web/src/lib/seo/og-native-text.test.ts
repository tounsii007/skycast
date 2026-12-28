import {describe,it,expect} from 'vitest';
import {nativeOgText} from './og-native-text';

describe('native Arabic-script social text',()=>{
  it.each([
    ['ar','خريطة الطقس','المدن والرياح'],
    ['fa','نقشهٔ آب‌وهوا','شهرها و باد'],
  ])('%s shapes joined script into bounded transparent image layers',async(_lang,title,subtitle)=>{
    const images=await nativeOgText({cityName:title,country:'',eyebrow:title,subtitle,kind:'map'});
    for(const [image,width,height]of [[images.title,640,180],[images.eyebrow,540,32],[images.subtitle!,640,70]] as const){
      expect(image.width).toBeLessThanOrEqual(width);
      expect(image.height).toBeLessThanOrEqual(height);
      expect(image.src.startsWith('data:image/png;base64,')).toBe(true);
      expect(Buffer.from(image.src.split(',')[1],'base64').subarray(1,4).toString()).toBe('PNG');
    }
  });
  it('escapes markup in externally supplied names before font shaping',async()=>{
    const images=await nativeOgText({cityName:'طقس <London> & Paris',country:'',eyebrow:'الطقس',kind:'map'});
    expect(images.title.width).toBeGreaterThan(0);
  });
});
