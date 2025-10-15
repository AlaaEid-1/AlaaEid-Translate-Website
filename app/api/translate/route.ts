import { NextRequest, NextResponse } from 'next/server';

const LIBRETRANSLATE_API_KEY = process.env.LIBRETRANSLATE_API_KEY;

// Simple language detection based on character sets
function detectLanguage(text: string): string {
  // Arabic characters range - check for Arabic letters
  const arabicRegex = /[\u0621-\u064A]/;
  if (arabicRegex.test(text)) {
    return 'ar';
  }

  // French specific characters
  const frenchRegex = /[àâäéèêëïîôöùûüÿñç]/i;
  if (frenchRegex.test(text)) {
    return 'fr';
  }

  // Spanish specific characters
  const spanishRegex = /[áéíóúüñ]/i;
  if (spanishRegex.test(text)) {
    return 'es';
  }

  // German specific characters
  const germanRegex = /[äöüß]/i;
  if (germanRegex.test(text)) {
    return 'de';
  }

  // Default to English
  return 'en';
}

export async function POST(request: NextRequest) {
  try {
    const { text, target } = await request.json();

    if (!text || !target) {
      return NextResponse.json({ error: 'Missing text or target language' }, { status: 400 });
    }

    // Detect source language
    const sourceLang = detectLanguage(text);
    console.log('Detected source language:', sourceLang, 'for text:', text);

    // If target is English and source is not English, ensure we translate from source to English
    if (target === 'en' && sourceLang !== 'en') {
      console.log('Translating from', sourceLang, 'to English');
    }

    let translatedText: string | null = null;

    // Try LibreTranslate first if API key is available
    if (LIBRETRANSLATE_API_KEY) {
      console.log('Trying LibreTranslate API first');
      try {
        const libreResponse = await fetch('https://libretranslate.com/translate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            q: text,
            source: sourceLang,
            target: target,
            api_key: LIBRETRANSLATE_API_KEY,
          }),
        });
        if (libreResponse.ok) {
          const libreData = await libreResponse.json();
          translatedText = libreData.translatedText || null;
          console.log('LibreTranslate result:', translatedText);
        } else {
          console.log('LibreTranslate failed with status:', libreResponse.status);
        }
      } catch (libreError) {
        console.error('LibreTranslate error:', libreError);
      }
    }

    // If LibreTranslate failed or no API key, try Google Translate with timeout
    if (!translatedText) {
      console.log('Trying Google Translate API');
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

        const response = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${target}&dt=t&q=${encodeURIComponent(text)}`, {
          method: 'GET',
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Google Translate API error:', response.status, errorText);
          throw new Error(`Google Translate API error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        console.log('Google Translate successful:', data);

        // Google Translate returns array with translated text
        translatedText = data[0] && data[0][0] && data[0][0][0] ? data[0][0][0] : null;
        console.log('Extracted translated text:', translatedText);
      } catch (googleError: any) {
        console.error('Google Translate error:', googleError);
        if (googleError.name === 'AbortError') {
          console.log('Google Translate request timed out');
        }
      }
    }

    // If translation is the same as input, try with auto-detection
    if (translatedText === text || !translatedText) {
      console.log('Translation failed or same as input, trying with auto-detection');
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);

        const autoResponse = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(text)}`, {
          method: 'GET',
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (autoResponse.ok) {
          const autoData = await autoResponse.json();
          translatedText = autoData[0] && autoData[0][0] && autoData[0][0][0] ? autoData[0][0][0] : null;
          console.log('Auto-detection translation result:', translatedText);
        }
      } catch (autoError: any) {
        console.error('Auto-detection error:', autoError);
      }
    }

    // If still no translation or translation is same as input, try LibreTranslate without API key as final fallback
    if (!translatedText || translatedText === text) {
      console.log('Translation failed or same as input, trying LibreTranslate without API key');
      try {
        const libreResponse = await fetch('https://libretranslate.com/translate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            q: text,
            source: sourceLang,
            target: target,
          }),
        });
        if (libreResponse.ok) {
          const libreData = await libreResponse.json();
          translatedText = libreData.translatedText || null;
          console.log('LibreTranslate fallback result:', translatedText);
        } else {
          console.log('LibreTranslate fallback failed with status:', libreResponse.status);
        }
      } catch (libreError) {
        console.error('LibreTranslate fallback error:', libreError);
      }
    }

    // If still no translation, return original text
    if (!translatedText) {
      translatedText = text;
    }

    console.log('Final translated text:', translatedText);
    return NextResponse.json({ translatedText });
  } catch (error) {
    console.error('Translation error:', error);
    return NextResponse.json({ error: 'Translation failed' }, { status: 500 });
  }
}
