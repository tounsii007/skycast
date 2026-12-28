import sharp from 'sharp';
import {join} from 'node:path';
import {OG_KINDS} from './og-kind';
import type {OgTextImage,OgTextImages,WeatherOgCardProps} from './og-weather';

const escapeMarkup=(text:string)=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let latinFontReady: Promise<void> | undefined;

function registerLatinFont(): Promise<void> {
  // Arabic/Persian cards can contain Latin names and units. Register the same
  // Latin font that Next bundles, so Pango does not need system fonts in Docker.
  return latinFontReady ??= sharp({text:{
    text:'A',font:'Geist',rgba:true,
    fontfile:join(process.cwd(),'node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf'),
  }}).png().toBuffer().then(()=>undefined);
}

async function textImage(text:string,color:string,width:number,height:number):Promise<OgTextImage> {
  const {data,info}=await sharp({text:{
    text:`<span foreground="${color}">${escapeMarkup(text.replace(/\s+/g,' ').trim())}</span>`,
    font:'Noto Sans Arabic, Geist',fontfile:join(process.cwd(),'public/fonts/NotoSansArabic-Regular.ttf'),
    width,height,rgba:true,align:'right',wrap:'word-char',
  }}).png().toBuffer({resolveWithObject:true});
  return {src:`data:image/png;base64,${data.toString('base64')}`,width:info.width,height:info.height};
}

/** Preserve joining, right-to-left order and Persian glyphs with the bundled OFL font. */
export async function nativeOgText(props:WeatherOgCardProps):Promise<OgTextImages> {
  await registerLatinFont();
  const accent=OG_KINDS[props.kind??'weather'].accent;
  const [title,eyebrow,country,subtitle,chips]=await Promise.all([
    textImage(props.cityName||'Weathervio','#ffffff',640,180),
    textImage(props.eyebrow||'Weathervio',accent,540,32),
    props.country?textImage(props.country,'#cfe0f5',480,42):undefined,
    props.subtitle?textImage(props.subtitle,'#93a3bd',640,70):undefined,
    Promise.all((props.chips??[]).slice(0,3).map(text=>textImage(text,'#aebbd1',180,25))),
  ]);
  return {title,eyebrow,country,subtitle,chips};
}
