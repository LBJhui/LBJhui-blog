# 第 23 章 JSON

## 23.1 语法

JSON 语法支持表示 3 种类型的值。

❑ 简单值：字符串、数值、布尔值和 `null` 可以在 JSON 中出现，就像在 JavaScript 中一样。特殊值 `undefined` 不可以。<br />
❑ 对象：第一种复杂数据类型，对象表示有序键/值对。每个值可以是简单值，也可以是复杂类型。<br />
❑ 数组：第二种复杂数据类型，数组表示可以通过数值索引访问的值的有序列表。数组的值可以是任意类型，包括简单值、对象，甚至其他数组。

### 23.1.1 简单值

最简单的 JSON 可以是一个数值，也可以是一个字符串，JavaScript 字符串与 JSON 字符串的主要区别是，JSON 字符串必须使用双引号（单引号会导致语法错误）。布尔值和 `null` 本身也是有效的 JSON 值。

### 23.1.2 对象

JSON 中的对象必须使用双引号把属性名包围起来。

与 JavaScript 对象字面量相比，JSON 主要有两处不同。首先，没有变量声明（JSON 中没有变量）。其次，最后没有分号（不需要，因为不是 JavaScript 语句）。同样，用引号将属性名包围起来才是有效的 JSON。属性的值可以是简单值或复杂数据类型值，后者可以在对象中再嵌入对象。

### 23.1.3 数组

JSON 中的数组使用方括号表示，元素之间以逗号分隔，且没有末尾逗号。数组元素可以是简单值、对象，甚至其他数组（即嵌套数组），例如 `[1, 2, 3]`、`[{ "a": 1 }, { "b": 2 }]`。

## 23.2 解析与序列化

### 23.2.1 JSON 对象

JSON 对象有两个方法：`stringify()` 和 `parse()`。在简单的情况下，这两个方法分别可以将 JavaScript 序列化为 JSON 字符串，以及将 JSON 解析为原生 JavaScript 值。

在序列化 JavaScript 对象时，所有函数和原型成员都会有意地在结果中省略。此外，值为 `undefined` 的任何属性也会被跳过。最终得到的就是所有实例属性均为有效 JSON 数据类型的表示。

### 23.2.2 序列化选项

`JSON.stringify()` 方法除了要序列化的对象，还可以接收两个参数。这两个参数可以用于指定其他序列化 JavaScript 对象的方式。第一个参数是过滤器，可以是数组或函数；第二个参数是用于缩进结果 JSON 字符串的选项。

#### 1．过滤结果

如果第二个参数是一个数组，那么 `JSON.stringify()` 返回的结果只会包含该数组中列出的对象属性。

```javascript
let book = {
  title: 'Professional JavaScript',
  authors: ['Nicholas C. Zakas', 'Matt Frisbie'],
  edition: 4,
  year: 2017
}
let jsonText = JSON.stringify(book, ['title', 'edition']) // '{"title":"Professional JavaScript","edition":4}'
```

如果第二个参数是一个函数，则行为又有不同。提供的函数接收两个参数：属性名（`key`）和属性值（`value`）。

```javascript
let book = {
  title: 'Professional JavaScript',
  authors: ['Nicholas C. Zakas', 'Matt Frisbie'],
  edition: 4,
  year: 2017
}
let jsonText = JSON.stringify(book, (key, value) => {
  switch (key) {
    case 'authors':
      return value.join(',')
    case 'year':
      return 5000
    case 'edition':
      return undefined
    default:
      return value
  }
})
// '{"title":"Professional JavaScript","authors":"Nicholas C. Zakas,Matt Frisbie","year":5000}'
```

#### 2．字符串缩进

`JSON.stringify()` 方法的第三个参数控制缩进和空格。在这个参数是数值时，表示每一级缩进的空格数。

```javascript
let book = {
  title: 'Professional JavaScript',
  authors: ['Nicholas C. Zakas', 'Matt Frisbie'],
  edition: 4,
  year: 2017
}
let jsonText = JSON.stringify(book, null, 4)
// '{\n' +
//   '    "title": "Professional JavaScript",\n' +
//   '    "authors": [\n' +
//   '        "Nicholas C. Zakas",\n' +
//   '        "Matt Frisbie"\n' +
//   '    ],\n' +
//   '    "edition": 4,\n' +
//   '    "year": 2017\n' +
//   '}'
```

注意，除了缩进，`JSON.stringify()` 方法还为方便阅读插入了换行符。这个行为对于所有有效的缩进参数都会发生。（只缩进不换行也没什么用。）最大缩进值为 10，大于 10 的值会自动设置为 10。

如果缩进参数是一个字符串而非数值，那么 JSON 字符串中就会使用这个字符串而不是空格来缩进。使用字符串时同样有 10 个字符的长度限制。如果字符串长度超过 10，则会在第 10 个字符处截断。

#### 3．`toJSON()` 方法

```javascript
let book = {
  title: 'Professional JavaScript',
  authors: ['Nicholas C. Zakas', 'Matt Frisbie'],
  edition: 4,
  year: 2017,
  toJSON: function () {
    return this.title
  }
}
let jsonText = JSON.stringify(book) // '"Professional JavaScript"'
```

`toJSON()` 方法可以与过滤函数一起使用，因此理解不同序列化流程的顺序非常重要。在把对象传给 `JSON.stringify()` 时会执行如下步骤。

（1）如果可以获取实际的值，则调用 `toJSON()` 方法获取实际的值，否则使用默认的序列化。<br />
（2）如果提供了第二个参数，则应用过滤。传入过滤函数的值就是第（1）步返回的值。<br />
（3）第（2）步返回的每个值都会相应地进行序列化。<br />
（4）如果提供了第三个参数，则相应地进行缩进。

### 23.2.3 解析选项

`JSON.parse()` 方法也可以接收一个额外的参数，这个函数会针对每个键/值对都调用一次。为区别于传给 `JSON.stringify()` 的起过滤作用的替代函数（`replacer`），这个函数被称为还原函数（`reviver`）。实际上它们的格式完全一样，即还原函数也接收两个参数，属性名（`key`）和属性值（`value`），另外也需要返回值。

如果还原函数返回 `undefined`，则结果中就会删除相应的键。如果返回了其他任何值，则该值就会成为相应键的值插入到结果中。

```javascript
let book = {
  title: 'Professional JavaScript',
  authors: ['Nicholas C. Zakas', 'Matt Frisbie'],
  edition: 4,
  year: 2017,
  releaseDate: new Date(2017, 11, 1)
}
let jsonText = JSON.stringify(book)
let bookCopy = JSON.parse(jsonText, (key, value) => (key == 'releaseDate' ? new Date(value) : value))
console.log(bookCopy.releaseDate.getFullYear()) // 2017
```

### 23.2.4 JSON 转换中的精度问题

因为 JavaScript 语言问题，数字大于 16 位后，会丢失 16 位以后的数字：比如声明 `let n = 1234567890123456789`，打印 `n` 之后会显示 1234567890123456800。

同理，`JSON.parse()` 将 JSON 字符串转为对象时，如果其中有大数字的值，也会发生精度丢失问题。

语法：

```javascript
JSON.parse(text)
/**
 * reviver 如果是函数，则规定了最初由解析产生的每个值在返回前的转换方式。不可调用的值将被忽略。
 */
JSON.parse(text, reviver)
```

```javascript
const json = `{
  "bigNumber": 1234567891234567891234567891323236565
}`

const obj = JSON.parse(json)
const bigObj = JSON.parse(json, (key, value, context) => {
  if (key === 'bigNumber') {
    // 忽略值，它已经损失了精度
    return BigInt(context.source)
  }
  return value
})

console.log(obj) // { bigNumber: 1.2345678912345678e+36 }
console.log(bigObj) // { bigNumber: 1234567891234567891234567891323236565n }
```

`obj` 中的 `bigNumber` 已经被转成双精度浮点数，精度无法恢复；而还原函数的第三个参数 `context` 提供了该值的原始 JSON 源文本 `context.source`，据此可以用 `BigInt()` 还原出完整的整数。

### 23.2.5 JSON 深拷贝的边界

`JSON.stringify()` 本身只是序列化，并不会拷贝任何东西。所谓 JSON 深拷贝，指的是 `JSON.parse(JSON.stringify(obj))` 这个组合：先按值把整棵对象树展开成字符串，再解析出一棵全新的对象树，因此新旧对象之间没有任何共享引用。

但这套写法只对纯 JSON 数据成立，遇到 JavaScript 特有的值会出现静默丢失，或者直接抛错。

| 值类型 | 作为对象属性 | 作为数组元素 |
| --- | --- | --- |
| `undefined` | 键被删除 | 变 `null` |
| 函数 | 键被删除 | 变 `null` |
| `Symbol`（作为值） | 键被删除 | 变 `null` |
| `Symbol`（作为键） | 整个属性被跳过 | — |
| `BigInt` | 抛 `TypeError` | 抛 `TypeError` |
| `NaN`、`Infinity`、`-Infinity` | 变 `null` | 变 `null` |
| `-0` | 变 `0` | 变 `0` |
| `Date` | 变 ISO 字符串，类型丢失 | 同 |
| `RegExp`、`Error`、`Map`、`Set` | 变 `{}` | 同 |
| 类实例 | 变普通对象，原型方法丢失 | 同 |
| 循环引用 | 抛 `TypeError` | 同 |
| 超过 `Number.MAX_SAFE_INTEGER` 的整数 | 精度丢失 | 同 |
| 不可枚举属性、getter | 不可枚举属性被丢弃；getter 被求值后写入结果 | 同 |

具体表现如下。

```javascript
JSON.stringify({ a: undefined, b: 1 }) // '{"b":1}'，a 这个键直接消失
JSON.stringify([undefined, function () {}]) // '[null,null]'，数组元素变 null

const copy = JSON.parse(JSON.stringify({ a: undefined, b: 1 }))
console.log('a' in copy) // false，注意结果不是 a === undefined

JSON.stringify({ b: 1n }) // TypeError: Do not know how to serialize a BigInt

const circular = {}
circular.self = circular
JSON.stringify(circular) // TypeError: Converting circular structure to JSON
```

还有两点需要注意。

（1）顶层值没有保护。`JSON.stringify(undefined)`、`JSON.stringify(function () {})`、`JSON.stringify(Symbol())` 都返回 `undefined`（是 `undefined` 值而非字符串），继续传给 `JSON.parse()` 会抛 `SyntaxError: "undefined" is not valid JSON`。所以这套写法只对对象和数组安全。

（2）`Date` 可以通过还原函数补救，但需要逐字段处理，字段一多就不实用。

```javascript
const source = { date: new Date(0) }
const copy = JSON.parse(JSON.stringify(source), (key, value) => (key === 'date' ? new Date(value) : value))
console.log(copy.date instanceof Date) // true
```

因此，只有数据完全由 `null`、布尔值、数字、字符串、纯对象和数组组成，并且不存在循环引用时，才适合使用这套写法，例如接口返回的数据、配置对象或状态管理中的纯数据 state。

如果需要保留 `Date`、`Map`、`Set`、`BigInt` 或循环引用，应改用 `structuredClone()`（现代浏览器与 Node 17 及以上）：

```javascript
const source = {
  date: new Date(),
  map: new Map([['a', 1]]),
  big: 1234567891234567891234567891323236565n
}
source.self = source // 循环引用

const cloned = structuredClone(source)
console.log(cloned.date instanceof Date) // true
console.log(cloned.map instanceof Map) // true
console.log(cloned.self === cloned) // true
```

`structuredClone()` 也不是万能的：函数和 `Symbol` 会抛 `DataCloneError`，类实例同样会丢失原型，`WeakMap`、`WeakSet` 无法克隆。需要保留原型或方法时，可以使用 `lodash` 的 `cloneDeep()`（函数按引用复制，不克隆闭包），或者自己写递归并借助 `WeakMap` 记录已拷贝的对象来处理循环引用。
