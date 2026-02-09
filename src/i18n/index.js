import {createI18n} from 'vue-i18n'
import enLocale from './en'
import cnLocale from './cn'
import twLocale from './tw'
import spLocale from './es'
import ptLocale from './pt'
import afLocale from './af'
import elLocale from './el'
import itLocale from './it'
import ruLocale from './ru'
import trLocale from './tr'
import deLocale from './de'
import frLocale from './fr'
import jaLocale from './ja'
import koLocale from './ko'
import msLocale from './ms'
import thLocale from './th'
import phLocale from './ph'
import arLocale from './ar'
import viLocale from './vi'
import hiLocale from './hi'
import idLocale from './id'
import Request from "@/service/request.js";

const messages = {
    'en': {
        ...enLocale
    },
    'cn': {
        ...cnLocale
    },
    'tw': {
        ...twLocale
    },
    'es': {
        ...spLocale
    },
    'pt': {
        ...ptLocale
    },
    'af': {
        ...afLocale
    },
    'el': {
        ...elLocale
    },
    'it': {
        ...itLocale
    },
    'ru': {
        ...ruLocale
    },
    'tr': {
        ...trLocale
    },
    'de': {
        ...deLocale
    },
    'fr': {
        ...frLocale
    },
    'ja': {
        ...jaLocale
    },
    'ko': {
        ...koLocale
    },
    'ms': {
        ...msLocale
    },
    'th': {
        ...thLocale
    },
    'ph': {
        ...phLocale
    },
    'ar': {
        ...arLocale
    },
    'vi': {
        ...viLocale
    },
    'hi': {
        ...hiLocale
    },
    'id': {
        ...idLocale
    }
}

const countryCode = {
    "AF": "ps", // Afghanistan
    "AL": "sq", // Albania
    "DZ": "ar", // Algeria
    "AS": "en", // American Samoa
    "AD": "ca", // Andorra
    "AO": "pt", // Angola
    "AI": "en", // Anguilla
    "AQ": "und", // Antarctica
    "AG": "en", // Antigua and Barbuda
    "AR": "es", // Argentina
    "AM": "hy", // Armenia
    "AW": "nl", // Aruba
    "AU": "en", // Australia
    "AT": "de", // Austria
    "AZ": "az", // Azerbaijan
    "BS": "en", // Bahamas
    "BH": "ar", // Bahrain
    "BD": "bn", // Bangladesh
    "BB": "en", // Barbados
    "BY": "be", // Belarus
    "BE": "nl", // Belgium
    "BZ": "en", // Belize
    "BJ": "fr", // Benin
    "BM": "en", // Bermuda
    "BT": "dz", // Bhutan
    "BO": "es", // Bolivia
    "BQ": "nl", // Bonaire, Sint Eustatius and Saba
    "BA": "bs", // Bosnia and Herzegovina
    "BW": "en", // Botswana
    "BV": "und", // Bouvet Island
    "BR": "pt", // Brazil
    "IO": "en", // British Indian Ocean Territory
    "BN": "ms", // Brunei Darussalam
    "BG": "bg", // Bulgaria
    "BF": "fr", // Burkina Faso
    "BI": "fr", // Burundi
    "CV": "pt", // Cabo Verde
    "KH": "km", // Cambodia
    "CM": "fr", // Cameroon
    "CA": "en", // Canada
    "KY": "en", // Cayman Islands
    "CF": "fr", // Central African Republic
    "TD": "fr", // Chad
    "CL": "es", // Chile
    "CN": "zh", // China
    "CX": "en", // Christmas Island
    "CC": "en", // Cocos (Keeling) Islands
    "CO": "es", // Colombia
    "KM": "ar", // Comoros
    "CG": "fr", // Congo
    "CD": "fr", // Congo (Democratic Republic of the)
    "CK": "en", // Cook Islands
    "CR": "es", // Costa Rica
    "HR": "hr", // Croatia
    "CU": "es", // Cuba
    "CW": "nl", // Curaçao
    "CY": "el", // Cyprus
    "CZ": "cs", // Czech Republic
    "CI": "fr", // Côte d'Ivoire
    "DK": "da", // Denmark
    "DJ": "fr", // Djibouti
    "DM": "en", // Dominica
    "DO": "es", // Dominican Republic
    "EC": "es", // Ecuador
    "EG": "ar", // Egypt
    "SV": "es", // El Salvador
    "GQ": "es", // Equatorial Guinea
    "ER": "ti", // Eritrea
    "EE": "et", // Estonia
    "SZ": "en", // Eswatini
    "ET": "am", // Ethiopia
    "FK": "en", // Falkland Islands (Malvinas)
    "FO": "fo", // Faroe Islands
    "FJ": "en", // Fiji
    "FI": "fi", // Finland
    "FR": "fr", // France
    "GF": "fr", // French Guiana
    "PF": "fr", // French Polynesia
    "TF": "fr", // French Southern Territories
    "GA": "fr", // Gabon
    "GM": "en", // Gambia
    "GE": "ka", // Georgia
    "DE": "de", // Germany
    "GH": "en", // Ghana
    "GI": "en", // Gibraltar
    "GR": "el", // Greece
    "GL": "kl", // Greenland
    "GD": "en", // Grenada
    "GP": "fr", // Guadeloupe
    "GU": "en", // Guam
    "GT": "es", // Guatemala
    "GG": "en", // Guernsey
    "GN": "fr", // Guinea
    "GW": "pt", // Guinea-Bissau
    "GY": "en", // Guyana
    "HT": "fr", // Haiti
    "HM": "und", // Heard Island and McDonald Islands
    "VA": "it", // Holy See
    "HN": "es", // Honduras
    "HK": "zh", // Hong Kong
    "HU": "hu", // Hungary
    "IS": "is", // Iceland
    "IN": "hi", // India
    "ID": "id", // Indonesia
    "IR": "fa", // Iran (Islamic Republic of)
    "IQ": "ar", // Iraq
    "IE": "en", // Ireland
    "IM": "en", // Isle of Man
    "IL": "he", // Israel
    "IT": "it", // Italy
    "JM": "en", // Jamaica
    "JP": "ja", // Japan
    "JE": "en", // Jersey
    "JO": "ar", // Jordan
    "KZ": "kk", // Kazakhstan
    "KE": "sw", // Kenya
    "KI": "en", // Kiribati
    "KP": "ko", // Korea (Democratic People's Republic of)
    "KR": "ko", // Korea (Republic of)
    "KW": "ar", // Kuwait
    "KG": "ky", // Kyrgyzstan
    "LA": "lo", // Lao People's Democratic Republic
    "LV": "lv", // Latvia
    "LB": "ar", // Lebanon
    "LS": "en", // Lesotho
    "LR": "en", // Liberia
    "LY": "ar", // Libya
    "LI": "de", // Liechtenstein
    "LT": "lt", // Lithuania
    "LU": "fr", // Luxembourg
    "MO": "zh", // Macao
    "MG": "mg", // Madagascar
    "MW": "en", // Malawi
    "MY": "ms",
    "TW": "tw",
    "RU": "ru",
    "SA": "ar"

}


const getLangInfo = async () => {
    let localLang = localStorage.getItem("lang")
    if (localLang) {
        return localLang
    }
    let code = 'en'
    try {
        debug
        let data = (await fetch('https://ip-api.io/json')).json()
        let result = await Promise.resolve(data)
        if (result.countryCode) {
            let ccode = result.countryCode
            if (countryCode[ccode]) {
                if (Object.keys(messages).includes(countryCode[ccode])) {
                    code = countryCode[ccode]
                    localStorage.setItem('lang', code)
                }
            }
        }
    }catch (err){

    }
    return code
}

let lang = await getLangInfo()


if (lang === 'ar') {
    document.documentElement.setAttribute('dir', 'rtl')
} else {
    document.documentElement.setAttribute('dir', 'rtr')
}

const i18n = createI18n({
    legacy: false,
    locale: lang, // 首先从缓存里拿，没有的话就用浏览器语言，
    fallbackLocale: 'en', // 设置备用语言
    messages,
    warnHtmlMessage: false
})

export default i18n