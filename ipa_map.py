# Mapping of International Phonetic Alphabet (IPA) symbols to Devanagari script (Sanskrit/Hindi)
# This uses a "closest sound" approach.

IPA_TO_DEVANAGARI = {
    # Vowels
    'ɑ': 'आ',   # calm
    'a': 'अ',   # cat (approx)
    'æ': 'ऐ',   # cat (alt)
    'ʌ': 'अ',   # cup
    'ə': 'अ',   # about (schwa)
    'ɛ': 'ए',   # bed
    'e': 'ए',   # hate
    'ɪ': 'इ',   # hit
    'i': 'ई',   # he
    'ɔ': 'ओ',   # law
    'o': 'ओ',   # go
    'ʊ': 'उ',   # book
    'u': 'ऊ',   # food
    'ju': 'यू', # use
    'y': 'य',   # yes? (sometimes IPA uses y for sound in 'u', but typically j in English IPA)
    'j': 'य',   # yes
    
    # Consonants
    'b': 'ब',
    'd': 'ड',   # day (retroflex closest in sound usually, or dental 'द') - typically English 'd' maps to 'ड'
    'ð': 'द',   # the
    'f': 'फ',
    'g': 'ग',
    'h': 'ह',
    'k': 'क',
    'l': 'ल',
    'm': 'म',
    'n': 'न',
    'ŋ': 'ङ',   # sing
    'p': 'प',
    'r': 'र',
    's': 'स',
    'ʃ': 'श',   # she
    't': 'ट',   # top (retroflex closest)
    'θ': 'थ',   # thing
    'v': 'व',
    'w': 'व',   # win
    'z': 'ज़',   # zoo (dotted ja)
    'ʒ': 'झ',   # vision (approx)
    'dʒ': 'ज',  # jar
    'tʃ': 'च',  # chat
    'ʔ': '',    # glottal stop (ignore)
    
    # Dipthongs / Variations
    'aɪ': 'आई', # my
    'aʊ': 'आउ', # cow
    'ɔɪ': 'ओइ', # boy
    'eɪ': 'ए',  # day
    'oʊ': 'ओ',  # go
    'ər': 'अर', # butter
    
    # Stress marks (ignore)
    'ˈ': '', 
    'ˌ': '',
    '.': '',
}

IPA_TO_IAST = {
    # Vowels
    'ɑ': 'ā',
    'a': 'a',
    'æ': 'ai',
    'ʌ': 'a',
    'ə': 'a',
    'ɛ': 'e',
    'e': 'e',
    'ɪ': 'i',
    'i': 'ī',
    'ɔ': 'o',
    'o': 'o',
    'ʊ': 'u',
    'u': 'ū',
    'ju': 'yū',
    'y': 'ya',
    'j': 'ya',
    
    # Consonants
    'b': 'ba',
    'd': 'ḍa', # retroflex
    'ð': 'da', # dental
    'f': 'pha',
    'g': 'ga',
    'h': 'ha',
    'k': 'ka',
    'l': 'la',
    'm': 'ma',
    'n': 'na',
    'ŋ': 'ṅa',
    'p': 'pa',
    'r': 'ra',
    's': 'sa',
    'ʃ': 'śa',
    't': 'ṭa', # retroflex
    'θ': 'tha',
    'v': 'va',
    'w': 'va',
    'z': 'za',
    'ʒ': 'zha',
    'dʒ': 'ja',
    'tʃ': 'cha',
    'ʔ': '',
    
    # Dipthongs / Variations
    'aɪ': 'āī',
    'aʊ': 'āu',
    'ɔɪ': 'oi',
    'eɪ': 'e',
    'oʊ': 'o',
    'ər': 'ara',
    
    # Stress marks (ignore)
    'ˈ': '', 
    'ˌ': '',
    '.': '',
}

def map_ipa_to_sanskrit(ipa_string):
    """Converts IPA to Devanagari."""
    return _map_ipa(ipa_string, IPA_TO_DEVANAGARI)

def map_ipa_to_iast(ipa_string):
    """Converts IPA to IAST (Romanized Sanskrit)."""
    # Note: IAST usually implies implicit 'a' at end of consonants,
    # but my map above adds 'a' explicitly to consonants for easier mapping reading.
    # However, strict IPA mapping usually maps sound-to-sound.
    # If the IPA ends in a consonant sound (e.g. 'k'), Sanskrit/IAST usually has implicit 'a'
    # unless virama is used. For names, usually we want the full sound 'ka'.
    # My map above includes 'a' in the values for consonants.
    return _map_ipa(ipa_string, IPA_TO_IAST)

def _map_ipa(ipa_string, mapping):
    result = []
    cleaned_ipa = ipa_string.replace('*', '')
    
    i = 0
    while i < len(cleaned_ipa):
        if i + 1 < len(cleaned_ipa):
            two_chars = cleaned_ipa[i:i+2]
            if two_chars in mapping:
                result.append(mapping[two_chars])
                i += 2
                continue
        
        char = cleaned_ipa[i]
        if char in mapping:
            result.append(mapping[char])
        else:
            result.append(char)
        i += 1
        
    return "".join(result)
