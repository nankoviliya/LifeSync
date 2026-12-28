export interface IFrontendSettings {
  languageOptions: ILanguageOption[];
  currencyOptions: ICurrencyOption[];
}

interface ILanguageOption {
  id: string;
  name: string;
  code: string;
}

interface ICurrencyOption {
  id: string;
  code: string;
  name: string;
  nativeName: string;
  symbol: string;
}
