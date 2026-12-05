// Small TextMate grammar for YARA rules (Shiki has none built in).
export default {
  name: 'yara',
  displayName: 'YARA',
  scopeName: 'source.yara',
  aliases: ['yar'],
  patterns: [
    { include: '#comments' },
    { include: '#rule' },
    { include: '#hexstring' },
    { include: '#regex' },
    { include: '#strings' },
    { include: '#sections' },
    { include: '#keywords' },
    { include: '#modules' },
    { include: '#variables' },
    { include: '#numbers' },
  ],
  repository: {
    comments: {
      patterns: [
        { name: 'comment.line.double-slash.yara', match: '//.*$' },
        { name: 'comment.block.yara', begin: '/\\*', end: '\\*/' },
      ],
    },
    rule: {
      match: '\\b(?:(private|global)\\s+)*(rule)\\s+([A-Za-z_][A-Za-z0-9_]*)',
      captures: {
        1: { name: 'storage.modifier.yara' },
        2: { name: 'storage.type.rule.yara' },
        3: { name: 'entity.name.function.yara' },
      },
    },
    sections: {
      match: '\\b(meta|strings|condition)\\s*:',
      captures: { 1: { name: 'keyword.control.section.yara' } },
    },
    hexstring: {
      begin: '(=)\\s*(\\{)',
      beginCaptures: { 1: { name: 'keyword.operator.yara' }, 2: { name: 'punctuation.definition.hex.begin.yara' } },
      end: '\\}',
      endCaptures: { 0: { name: 'punctuation.definition.hex.end.yara' } },
      patterns: [
        { include: '#comments' },
        { name: 'constant.numeric.hex.yara', match: '[0-9A-Fa-f?~]{2}' },
        { name: 'keyword.operator.jump.yara', match: '\\[[0-9\\-\\s]*\\]' },
        { name: 'keyword.operator.alternation.yara', match: '[|()]' },
      ],
    },
    regex: {
      begin: '(=)\\s*(/)(?![/*])',
      beginCaptures: { 1: { name: 'keyword.operator.yara' }, 2: { name: 'punctuation.definition.string.begin.yara' } },
      end: '(/)([is]*)',
      endCaptures: { 1: { name: 'punctuation.definition.string.end.yara' }, 2: { name: 'storage.modifier.yara' } },
      contentName: 'string.regexp.yara',
      patterns: [{ name: 'constant.character.escape.yara', match: '\\\\.' }],
    },
    strings: {
      name: 'string.quoted.double.yara',
      begin: '"',
      end: '"',
      patterns: [{ name: 'constant.character.escape.yara', match: '\\\\.' }],
    },
    keywords: {
      patterns: [
        {
          name: 'keyword.operator.word.yara',
          match:
            '\\b(and|or|not|any|all|none|of|them|for|in|at|matches|contains|icontains|startswith|istartswith|endswith|iendswith|iequals|defined)\\b',
        },
        {
          name: 'storage.modifier.string.yara',
          match: '\\b(nocase|wide|ascii|fullword|xor|base64|base64wide|private)\\b',
        },
        { name: 'keyword.control.import.yara', match: '\\b(import|include)\\b' },
        { name: 'constant.language.yara', match: '\\b(true|false|filesize|entrypoint)\\b' },
        { name: 'keyword.operator.yara', match: '==|!=|<=|>=|<|>|\\.\\.|=' },
      ],
    },
    modules: {
      match: '\\b(pe|elf|math|hash|dotnet|magic|time|console|string|cuckoo|macho|dex|lnk)\\.',
      captures: { 1: { name: 'support.module.yara' } },
    },
    variables: {
      name: 'variable.other.yara',
      match: '[$#@!][A-Za-z0-9_]*\\*?',
    },
    numbers: {
      name: 'constant.numeric.yara',
      match: '\\b(0x[0-9A-Fa-f]+|\\d+(?:KB|MB)?)\\b',
    },
  },
};
