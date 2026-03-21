// import { uciLoadValidate } from 'procd'
// import { renderNginxConfig as renderNginxConfig } from './generators/nginx.uc.ts'

// import { omit } from 'loudash'
// const { renderNginxConfig } = loadfile('./generators/nginx.uc.ts')()
// const nginx = require('./generators/nginx.uc.ts')
// const { renderNginxConfig } = nginx
import { renderNginxConfig } from './generators/nginx.uc.ts'

// export { renderNginxConfig }

// function runsAs() {
//   try {
//     die();
//   }
//   catch(e) {
//     return e.stacktrace;
//     return e.stacktrace[1].function; // === "module";
//   }

//   return false;
// }

// print(sprintf('%J', runsAs()), '\n');

// print(sprintf('%J', omit(global.global, ['modules'])), '\n')
// print(sprintf('%J', keys(global.modules)), '\n')
// print(global.modules, '\n')

const config = renderNginxConfig(
  {
    debug: false,
    pcreJit: false,
    select: true,
    poll: true,
    mail: false,
    zlib: false,
    stream: true,
    streamRealIp: false,
    streamSsl: false,
    streamSslPreread: false,
    streamGeoip2: false,
    streamAcme: false,
    streamJs: false,
    httpAcme: true,
    httpGeoip2: true,
    httpJs: true,
    listenTransparentPatch: true,
    proxySocketMarkPatch: true,
  },
  {
    daemon: false,
    error_log: {
      target: '',
      level: 'notice',
    },
    events: {
      accept_mutex: false,
      multi_accept: false,
      use: 'poll',
    },
    http: {
      server: {
        location: {
          target: '/uri-prefix',
          location: {
            target: '= /exact-uri',
            _raw: [''],
          },
        },
      },
    },
    stream: [
      {
        include: [''],
        preread_buffer_size: '123k',
        allow: ['127.0.0.1/32', '192.168.1.1/8', '0.0.0.0'],
        geo: {
          sourceVar: '$remote_addr',
          targetVar: '$asdasd',
          ranges: false,
          values: ['192.168.1.1/8', 'ru'],
        },
        map: {
          sourceValue: '$remote_addr',
          targetVar: '$qwe',
          // hostnames: true,
          values: [['', '$1']],
        },
      },
    ],
  },
)
print(config)
print('\n')

exit(0)

export { renderNginxConfig }
// const { isValid, data, ubusValidates, errors, messages } = uciLoadValidate({
//   system: {
//     system: [
//       'hostname:string:OpenWrt',
//       'conloglevel:uinteger:8',
//       'zonename:string',
//       'buffersize:uinteger',
//       'timezone:string:UTC',
//       'asdasd:list(uinteger)',
//     ],
//     system2: [
//       'hostname:string:OpenWrt',
//       'conloglevel:uinteger:8',
//       // 'zonename:uinteger',
//       'buffersize:uinteger',
//       'timezone:string:UTC',
//       'asdasd:list(uinteger)',
//     ],
//   },
// })

// print(`isValid: ${isValid}\n`)
// print(`data: ${data}\n`)
// print(`ubusValidates: ${ubusValidates}\n`)
// print(`errors: ${errors}\n`)
// print(`messages: ${messages}\n`)
