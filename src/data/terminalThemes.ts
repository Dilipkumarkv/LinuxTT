export type TerminalThemeId =
  | 'slate'
  | 'dracula'
  | 'solarized-dark'
  | 'monokai'
  | 'solarized-light';

export interface TerminalSyntaxPalette {
  operator: string;
  string: string;
  sudo: string;
  command: string;
  flag: string;
  path: string;
  arg: string;
  promptFallback: string;
  promptUserHost: string;
  promptColon: string;
  promptCwd: string;
  promptSymbol: string;
  tableHeader: string;
  comment: string;
  outputDefault: string;
  permDir: string;
  permFile: string;
  statusGood: string;
  statusWarn: string;
  ip: string;
  dirName: string;
  outputPath: string;
}

export interface TerminalTheme {
  id: TerminalThemeId;
  name: string;
  subtitle: string;
  /** Preview swatch Tailwind bg classes: [background, command, accent, highlight] */
  swatches: [string, string, string, string];
  shell: {
    container: string;
    toolbar: string;
    toolbarTitle: string;
    toolbarIcon: string;
    toolbarButton: string;
    themeTrigger: string;
    themeMenu: string;
    themeMenuItem: string;
    themeMenuItemActive: string;
    themeMenuSubtext: string;
    outputArea: string;
    outputText: string;
    inputBar: string;
    inputField: string;
    runButton: string;
    runningText: string;
    runningCmd: string;
    stopButton: string;
    footer: string;
    footerLabel: string;
    quickChip: string;
    shortcutsRow: string;
    shortcutsLead: string;
    kbd: string;
    errorBox: string;
    errorIcon: string;
    errorLabel: string;
    errorText: string;
    successBox: string;
    successIcon: string;
    systemBox: string;
    systemIcon: string;
    systemLabel: string;
    systemText: string;
    coachBox: string;
    coachIcon: string;
    coachLabel: string;
    coachText: string;
    coachButton: string;
  };
  syntax: TerminalSyntaxPalette;
}

export const TERMINAL_THEMES: TerminalTheme[] = [
  {
    id: 'slate',
    name: 'Default Slate',
    subtitle: 'Balanced cool dark',
    swatches: ['bg-slate-900', 'bg-emerald-400', 'bg-sky-400', 'bg-amber-300'],
    shell: {
      container: 'bg-slate-900 border-slate-800',
      toolbar: 'bg-slate-950 border-slate-800',
      toolbarTitle: 'text-slate-300',
      toolbarIcon: 'text-sky-400',
      toolbarButton: 'text-slate-300 hover:text-white hover:bg-slate-800',
      themeTrigger:
        'text-slate-200 bg-slate-900 hover:bg-slate-800 border-slate-700',
      themeMenu: 'bg-slate-950 border-slate-700 text-slate-100',
      themeMenuItem: 'hover:bg-slate-800/90 text-slate-200',
      themeMenuItemActive: 'bg-slate-800 text-white',
      themeMenuSubtext: 'text-slate-400',
      outputArea: 'bg-slate-900',
      outputText: 'text-slate-200',
      inputBar: 'bg-slate-950/80 border-slate-800',
      inputField: 'text-white placeholder:text-slate-500 caret-sky-400',
      runButton: 'text-white bg-sky-600 hover:bg-sky-500',
      runningText: 'text-amber-300',
      runningCmd: 'text-white',
      stopButton: 'text-white bg-rose-600 hover:bg-rose-500',
      footer: 'bg-slate-950 border-slate-800/90',
      footerLabel: 'text-slate-400',
      quickChip:
        'text-slate-200 bg-slate-800 hover:bg-slate-700 border-slate-700',
      shortcutsRow: 'border-slate-800/80 text-slate-400',
      shortcutsLead: 'text-slate-500',
      kbd: 'text-slate-200',
      errorBox: 'bg-rose-950/50 border-rose-800/70 text-rose-200',
      errorIcon: 'text-rose-400',
      errorLabel: 'text-rose-300',
      errorText: 'text-rose-100',
      successBox: 'text-emerald-200 bg-emerald-950/60 border-emerald-800/70',
      successIcon: 'text-emerald-400',
      systemBox: 'bg-slate-800/55 border-slate-700/80 text-sky-100/90',
      systemIcon: 'text-sky-400',
      systemLabel: 'text-sky-300',
      systemText: 'text-slate-300',
      coachBox: 'bg-amber-950/45 border-amber-700/70 text-amber-100',
      coachIcon: 'text-amber-300',
      coachLabel: 'text-amber-300',
      coachText: 'text-amber-50/95',
      coachButton: 'text-slate-950 bg-amber-300 hover:bg-amber-200',
    },
    syntax: {
      operator: 'text-fuchsia-300 font-semibold',
      string: 'text-yellow-200',
      sudo: 'text-amber-300 font-semibold',
      command: 'text-emerald-300 font-semibold',
      flag: 'text-sky-300',
      path: 'text-cyan-200',
      arg: 'text-slate-100',
      promptFallback: 'text-sky-400 font-medium',
      promptUserHost: 'text-emerald-400',
      promptColon: 'text-slate-400',
      promptCwd: 'text-sky-400',
      promptSymbol: 'text-slate-300',
      tableHeader: 'text-slate-400 font-semibold',
      comment: 'text-slate-400 italic',
      outputDefault: 'text-slate-200',
      permDir: 'text-sky-300 font-medium',
      permFile: 'text-amber-200',
      statusGood: 'text-emerald-300 font-medium',
      statusWarn: 'text-amber-300 font-medium',
      ip: 'text-violet-300',
      dirName: 'text-sky-300 font-medium',
      outputPath: 'text-cyan-200',
    },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    subtitle: 'Rich violet contrast',
    swatches: ['bg-[#282a36]', 'bg-[#50fa7b]', 'bg-[#bd93f9]', 'bg-[#ff79c6]'],
    shell: {
      container: 'bg-[#282a36] border-[#44475a]',
      toolbar: 'bg-[#21222c] border-[#44475a]',
      toolbarTitle: 'text-[#f8f8f2]',
      toolbarIcon: 'text-[#bd93f9]',
      toolbarButton: 'text-[#d6d8e4] hover:text-[#f8f8f2] hover:bg-[#44475a]',
      themeTrigger:
        'text-[#f8f8f2] bg-[#282a36] hover:bg-[#343746] border-[#44475a]',
      themeMenu: 'bg-[#21222c] border-[#44475a] text-[#f8f8f2]',
      themeMenuItem: 'hover:bg-[#343746] text-[#f8f8f2]',
      themeMenuItemActive: 'bg-[#44475a] text-[#f8f8f2]',
      themeMenuSubtext: 'text-[#9ea7cc]',
      outputArea: 'bg-[#282a36]',
      outputText: 'text-[#f8f8f2]',
      inputBar: 'bg-[#21222c] border-[#44475a]',
      inputField: 'text-[#f8f8f2] placeholder:text-[#7c89b5] caret-[#ff79c6]',
      runButton: 'text-[#21222c] bg-[#bd93f9] hover:bg-[#caa6ff]',
      runningText: 'text-[#f1fa8c]',
      runningCmd: 'text-[#f8f8f2]',
      stopButton: 'text-[#21222c] bg-[#ff5555] hover:bg-[#ff6e6e]',
      footer: 'bg-[#21222c] border-[#44475a]',
      footerLabel: 'text-[#9ea7cc]',
      quickChip:
        'text-[#f8f8f2] bg-[#343746] hover:bg-[#44475a] border-[#4d5167]',
      shortcutsRow: 'border-[#44475a]/80 text-[#9ea7cc]',
      shortcutsLead: 'text-[#8490b8]',
      kbd: 'text-[#f8f8f2]',
      errorBox: 'bg-[#3c2430] border-[#ff5555]/50 text-[#ffd6d6]',
      errorIcon: 'text-[#ff5555]',
      errorLabel: 'text-[#ff79c6]',
      errorText: 'text-[#ffe6e6]',
      successBox: 'text-[#d8ffe3] bg-[#213831] border-[#50fa7b]/40',
      successIcon: 'text-[#50fa7b]',
      systemBox: 'bg-[#303344] border-[#4d5167] text-[#e7e9f5]',
      systemIcon: 'text-[#8be9fd]',
      systemLabel: 'text-[#8be9fd]',
      systemText: 'text-[#d6d8e4]',
      coachBox: 'bg-[#38332a] border-[#ffb86c]/55 text-[#fff1d6]',
      coachIcon: 'text-[#ffb86c]',
      coachLabel: 'text-[#f1fa8c]',
      coachText: 'text-[#f8f8f2]',
      coachButton: 'text-[#21222c] bg-[#f1fa8c] hover:bg-[#f7fdab]',
    },
    syntax: {
      operator: 'text-[#ff79c6] font-semibold',
      string: 'text-[#f1fa8c]',
      sudo: 'text-[#ffb86c] font-semibold',
      command: 'text-[#50fa7b] font-semibold',
      flag: 'text-[#bd93f9]',
      path: 'text-[#8be9fd]',
      arg: 'text-[#f8f8f2]',
      promptFallback: 'text-[#bd93f9] font-medium',
      promptUserHost: 'text-[#50fa7b]',
      promptColon: 'text-[#9ea7cc]',
      promptCwd: 'text-[#8be9fd]',
      promptSymbol: 'text-[#ff79c6]',
      tableHeader: 'text-[#9ea7cc] font-semibold',
      comment: 'text-[#8b98c7] italic',
      outputDefault: 'text-[#f8f8f2]',
      permDir: 'text-[#8be9fd] font-medium',
      permFile: 'text-[#f1fa8c]',
      statusGood: 'text-[#50fa7b] font-medium',
      statusWarn: 'text-[#ffb86c] font-medium',
      ip: 'text-[#bd93f9]',
      dirName: 'text-[#8be9fd] font-medium',
      outputPath: 'text-[#8be9fd]',
    },
  },
  {
    id: 'solarized-dark',
    name: 'Solarized Dark',
    subtitle: 'Low-glare blue-green',
    swatches: ['bg-[#002b36]', 'bg-[#859900]', 'bg-[#268bd2]', 'bg-[#2aa198]'],
    shell: {
      container: 'bg-[#002b36] border-[#0c4554]',
      toolbar: 'bg-[#073642] border-[#0c4554]',
      toolbarTitle: 'text-[#93a1a1]',
      toolbarIcon: 'text-[#2aa198]',
      toolbarButton: 'text-[#93a1a1] hover:text-[#fdf6e3] hover:bg-[#0d4958]',
      themeTrigger:
        'text-[#eee8d5] bg-[#002b36] hover:bg-[#0a3f4d] border-[#155666]',
      themeMenu: 'bg-[#073642] border-[#155666] text-[#eee8d5]',
      themeMenuItem: 'hover:bg-[#0d4958] text-[#eee8d5]',
      themeMenuItemActive: 'bg-[#125566] text-[#fdf6e3]',
      themeMenuSubtext: 'text-[#839496]',
      outputArea: 'bg-[#002b36]',
      outputText: 'text-[#93a1a1]',
      inputBar: 'bg-[#073642] border-[#0c4554]',
      inputField: 'text-[#eee8d5] placeholder:text-[#657b83] caret-[#2aa198]',
      runButton: 'text-[#fdf6e3] bg-[#268bd2] hover:bg-[#3298e0]',
      runningText: 'text-[#b58900]',
      runningCmd: 'text-[#fdf6e3]',
      stopButton: 'text-[#fdf6e3] bg-[#dc322f] hover:bg-[#e74c48]',
      footer: 'bg-[#073642] border-[#0c4554]',
      footerLabel: 'text-[#839496]',
      quickChip:
        'text-[#eee8d5] bg-[#002b36] hover:bg-[#0d4958] border-[#155666]',
      shortcutsRow: 'border-[#0f4a59] text-[#839496]',
      shortcutsLead: 'text-[#657b83]',
      kbd: 'text-[#eee8d5]',
      errorBox: 'bg-[#2b1f22] border-[#dc322f]/50 text-[#f9d0ce]',
      errorIcon: 'text-[#ea6962]',
      errorLabel: 'text-[#f18f8a]',
      errorText: 'text-[#fce3e2]',
      successBox: 'text-[#d9ebaa] bg-[#16362d] border-[#859900]/50',
      successIcon: 'text-[#9cb312]',
      systemBox: 'bg-[#073642] border-[#155666] text-[#eee8d5]',
      systemIcon: 'text-[#2aa198]',
      systemLabel: 'text-[#39bdb3]',
      systemText: 'text-[#b5c2c2]',
      coachBox: 'bg-[#1c322b] border-[#b58900]/60 text-[#fdf6e3]',
      coachIcon: 'text-[#d4a928]',
      coachLabel: 'text-[#e0b83a]',
      coachText: 'text-[#eee8d5]',
      coachButton: 'text-[#002b36] bg-[#d4a928] hover:bg-[#e5bc3e]',
    },
    syntax: {
      operator: 'text-[#e0569a] font-semibold',
      string: 'text-[#d4a928]',
      sudo: 'text-[#e36c39] font-semibold',
      command: 'text-[#9eb514] font-semibold',
      flag: 'text-[#4ca8e8]',
      path: 'text-[#39bdb3]',
      arg: 'text-[#eee8d5]',
      promptFallback: 'text-[#4ca8e8] font-medium',
      promptUserHost: 'text-[#9eb514]',
      promptColon: 'text-[#839496]',
      promptCwd: 'text-[#4ca8e8]',
      promptSymbol: 'text-[#93a1a1]',
      tableHeader: 'text-[#839496] font-semibold',
      comment: 'text-[#657b83] italic',
      outputDefault: 'text-[#b5c2c2]',
      permDir: 'text-[#4ca8e8] font-medium',
      permFile: 'text-[#d4a928]',
      statusGood: 'text-[#9eb514] font-medium',
      statusWarn: 'text-[#e36c39] font-medium',
      ip: 'text-[#8f95e8]',
      dirName: 'text-[#4ca8e8] font-medium',
      outputPath: 'text-[#39bdb3]',
    },
  },
  {
    id: 'monokai',
    name: 'Monokai',
    subtitle: 'Warm vivid syntax',
    swatches: ['bg-[#272822]', 'bg-[#a6e22e]', 'bg-[#f92672]', 'bg-[#66d9ef]'],
    shell: {
      container: 'bg-[#272822] border-[#3e3d32]',
      toolbar: 'bg-[#1e1f1c] border-[#3e3d32]',
      toolbarTitle: 'text-[#f8f8f2]',
      toolbarIcon: 'text-[#a6e22e]',
      toolbarButton: 'text-[#cfcfc2] hover:text-[#f8f8f2] hover:bg-[#3e3d32]',
      themeTrigger:
        'text-[#f8f8f2] bg-[#272822] hover:bg-[#373830] border-[#49483e]',
      themeMenu: 'bg-[#1e1f1c] border-[#49483e] text-[#f8f8f2]',
      themeMenuItem: 'hover:bg-[#373830] text-[#f8f8f2]',
      themeMenuItemActive: 'bg-[#49483e] text-[#f8f8f2]',
      themeMenuSubtext: 'text-[#a59f85]',
      outputArea: 'bg-[#272822]',
      outputText: 'text-[#f8f8f2]',
      inputBar: 'bg-[#1e1f1c] border-[#3e3d32]',
      inputField: 'text-[#f8f8f2] placeholder:text-[#8f8a74] caret-[#f92672]',
      runButton: 'text-[#1e1f1c] bg-[#a6e22e] hover:bg-[#b7ee47]',
      runningText: 'text-[#e6db74]',
      runningCmd: 'text-[#f8f8f2]',
      stopButton: 'text-white bg-[#f92672] hover:bg-[#ff4287]',
      footer: 'bg-[#1e1f1c] border-[#3e3d32]',
      footerLabel: 'text-[#a59f85]',
      quickChip:
        'text-[#f8f8f2] bg-[#373830] hover:bg-[#49483e] border-[#525145]',
      shortcutsRow: 'border-[#3e3d32] text-[#a59f85]',
      shortcutsLead: 'text-[#8f8a74]',
      kbd: 'text-[#f8f8f2]',
      errorBox: 'bg-[#3d212a] border-[#f92672]/50 text-[#ffd6e4]',
      errorIcon: 'text-[#f92672]',
      errorLabel: 'text-[#ff6ea3]',
      errorText: 'text-[#ffe6ef]',
      successBox: 'text-[#e5f9bd] bg-[#2c361e] border-[#a6e22e]/45',
      successIcon: 'text-[#a6e22e]',
      systemBox: 'bg-[#32332b] border-[#49483e] text-[#f8f8f2]',
      systemIcon: 'text-[#66d9ef]',
      systemLabel: 'text-[#66d9ef]',
      systemText: 'text-[#d8d8cc]',
      coachBox: 'bg-[#383424] border-[#e6db74]/50 text-[#faf7dc]',
      coachIcon: 'text-[#fd971f]',
      coachLabel: 'text-[#e6db74]',
      coachText: 'text-[#f8f8f2]',
      coachButton: 'text-[#1e1f1c] bg-[#e6db74] hover:bg-[#f2ea96]',
    },
    syntax: {
      operator: 'text-[#f92672] font-semibold',
      string: 'text-[#e6db74]',
      sudo: 'text-[#fd971f] font-semibold',
      command: 'text-[#a6e22e] font-semibold',
      flag: 'text-[#66d9ef]',
      path: 'text-[#ae81ff]',
      arg: 'text-[#f8f8f2]',
      promptFallback: 'text-[#66d9ef] font-medium',
      promptUserHost: 'text-[#a6e22e]',
      promptColon: 'text-[#a59f85]',
      promptCwd: 'text-[#66d9ef]',
      promptSymbol: 'text-[#f92672]',
      tableHeader: 'text-[#a59f85] font-semibold',
      comment: 'text-[#8f8a74] italic',
      outputDefault: 'text-[#f8f8f2]',
      permDir: 'text-[#66d9ef] font-medium',
      permFile: 'text-[#e6db74]',
      statusGood: 'text-[#a6e22e] font-medium',
      statusWarn: 'text-[#fd971f] font-medium',
      ip: 'text-[#ae81ff]',
      dirName: 'text-[#66d9ef] font-medium',
      outputPath: 'text-[#66d9ef]',
    },
  },
  {
    id: 'solarized-light',
    name: 'Solarized Light',
    subtitle: 'Daylight cream contrast',
    swatches: ['bg-[#fdf6e3]', 'bg-[#5d7000]', 'bg-[#1b6ca8]', 'bg-[#b55309]'],
    shell: {
      container: 'bg-[#fdf6e3] border-[#d8d0ba]',
      toolbar: 'bg-[#eee8d5] border-[#d8d0ba]',
      toolbarTitle: 'text-[#475b62]',
      toolbarIcon: 'text-[#1b6ca8]',
      toolbarButton: 'text-[#475b62] hover:text-[#073642] hover:bg-[#e1dac4]',
      themeTrigger:
        'text-[#073642] bg-[#fdf6e3] hover:bg-[#f4ecd6] border-[#cfc6ae]',
      themeMenu: 'bg-[#fdf6e3] border-[#cfc6ae] text-[#073642]',
      themeMenuItem: 'hover:bg-[#eee8d5] text-[#073642]',
      themeMenuItemActive: 'bg-[#e4ddc8] text-[#002b36]',
      themeMenuSubtext: 'text-[#586e75]',
      outputArea: 'bg-[#fdf6e3]',
      outputText: 'text-[#36494f]',
      inputBar: 'bg-[#eee8d5] border-[#d8d0ba]',
      inputField: 'text-[#002b36] placeholder:text-[#6e8188] caret-[#1b6ca8]',
      runButton: 'text-white bg-[#1b6ca8] hover:bg-[#155a8d]',
      runningText: 'text-[#9c6500]',
      runningCmd: 'text-[#002b36]',
      stopButton: 'text-white bg-[#c92a2a] hover:bg-[#b02020]',
      footer: 'bg-[#eee8d5] border-[#d8d0ba]',
      footerLabel: 'text-[#586e75]',
      quickChip:
        'text-[#073642] bg-[#fdf6e3] hover:bg-[#e4ddc8] border-[#cfc6ae]',
      shortcutsRow: 'border-[#d8d0ba] text-[#586e75]',
      shortcutsLead: 'text-[#475b62]',
      kbd: 'text-[#002b36] font-semibold',
      errorBox: 'bg-[#fceae8] border-[#e2a7a2] text-[#7a1d1a]',
      errorIcon: 'text-[#c92a2a]',
      errorLabel: 'text-[#a3201c]',
      errorText: 'text-[#5c1614]',
      successBox: 'text-[#2b4d12] bg-[#edf5dc] border-[#b7cf82]',
      successIcon: 'text-[#5d7000]',
      systemBox: 'bg-[#f4eedc] border-[#d5ccb3] text-[#073642]',
      systemIcon: 'text-[#1b6ca8]',
      systemLabel: 'text-[#1b6ca8]',
      systemText: 'text-[#475b62]',
      coachBox: 'bg-[#fef6de] border-[#d9b65b] text-[#4a3500]',
      coachIcon: 'text-[#b55309]',
      coachLabel: 'text-[#8f4c00]',
      coachText: 'text-[#3d2d00]',
      coachButton: 'text-white bg-[#b55309] hover:bg-[#994507]',
    },
    syntax: {
      operator: 'text-[#b5226a] font-semibold',
      string: 'text-[#8f6200]',
      sudo: 'text-[#b54708] font-semibold',
      command: 'text-[#536800] font-semibold',
      flag: 'text-[#1b6ca8]',
      path: 'text-[#11736b]',
      arg: 'text-[#073642]',
      promptFallback: 'text-[#1b6ca8] font-medium',
      promptUserHost: 'text-[#536800]',
      promptColon: 'text-[#586e75]',
      promptCwd: 'text-[#1b6ca8]',
      promptSymbol: 'text-[#475b62]',
      tableHeader: 'text-[#586e75] font-semibold',
      comment: 'text-[#657b83] italic',
      outputDefault: 'text-[#36494f]',
      permDir: 'text-[#1b6ca8] font-medium',
      permFile: 'text-[#8f6200]',
      statusGood: 'text-[#536800] font-medium',
      statusWarn: 'text-[#b54708] font-medium',
      ip: 'text-[#5256b8]',
      dirName: 'text-[#1b6ca8] font-medium',
      outputPath: 'text-[#11736b]',
    },
  },
];

export const DEFAULT_TERMINAL_THEME_ID: TerminalThemeId = 'slate';

export function getTerminalTheme(id: string): TerminalTheme {
  return (
    TERMINAL_THEMES.find((theme) => theme.id === id) || TERMINAL_THEMES[0]
  );
}
