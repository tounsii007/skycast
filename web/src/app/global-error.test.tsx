import {describe,it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {LOCALES} from "@/lib/i18n";
import {recoveryCopy} from "@/lib/recovery-copy";
import {PathnameContext} from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import GlobalError from './global-error';

describe('global error without app providers',()=>{
  it.each(LOCALES.map(l=>l.code))('%s renders its language, direction and recovery controls on the server',code=>{
    const pathname=code.startsWith('en')?'/':`/${code}/weather-map`;
    const html=renderToStaticMarkup(<PathnameContext.Provider value={pathname}><GlobalError error={Object.assign(new Error('fixture'),{digest:'test-123'})} reset={()=>{}}/></PathnameContext.Provider>);
    const lang=code.split('-')[0];
    expect(html).toContain(`lang="${lang}"`);
    expect(html).toContain(`dir="${['ar','fa'].includes(lang)?'rtl':'ltr'}"`);
    const escaped=(s:string)=>s.replaceAll('&','&amp;').replaceAll("'",'&#x27;');
    expect(html).toContain(escaped(recoveryCopy(code).fatalBody));
    expect(html).toContain(escaped(recoveryCopy(code).reload));
    expect(html).toContain('test-123');
  });
  it('can render when the Next pathname context is absent',()=>{
    expect(renderToStaticMarkup(<GlobalError error={new Error('fixture')} reset={()=>{}}/>)).toContain('lang="en"');
  });
});
