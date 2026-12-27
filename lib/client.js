/**
 * dsh-compaction-policy — browser half.
 *
 * Hand-written client bundle in the loader's lazy-CJS factory format
 * (`window.__ModuleLoader__.load({ id: <package name>, factory })`), which is
 * what the client module system serves for a package declaring `dsh.client` and
 * exporting `./client`. No build step: the artifact IS this file.
 *
 * It contributes one Settings left-sidebar section (`settings.section`, the same
 * slot the plugin market and the config manager use) and one
 * `plugins.bundle.settings` entry, so the panel also renders on the Plugins
 * page's Settings tab for its own bundle. The panel follows DSH's own
 * language: every string comes from the `locale` service dictionaries below, and
 * English is the fallback locale, so it is what shows when no language is chosen.
 */
window.__ModuleLoader__.load({
  id: 'dsh-compaction-policy',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports

    var React = require('react')

    /** Must equal the bundle row id and the host settings namespace. */
    var NS = 'compaction-policy'
    var inject = ['slots', 'configForms', 'locale']

    /**
     * Message catalogue. English is the terminal fallback in DSH's lookup chain,
     * so it has to be complete; every other locale may omit keys and inherit.
     */
    var MESSAGES = {
      en: {
        sectionLabel: 'Compaction policy',
        intro1:
          'This plugin edits no DSH config file. It steps in before every automatic compaction check and lets DSH run its own logic only once the context has reached the threshold you set here.',
        intro2:
          'DSH 0.4+ triggers at min(window × ratio, window − output reserve), defaulting to 0.9 and 32,768 — 0.3 and earlier used a fixed 65,536-token reserve. The reserve term still dominates on smaller windows (at the stock numbers a 128k window compacts near 75%), so this plugin re-runs the same formula with your own ratio and reserve, and only lets the native check through once the context reaches that threshold. Lowering the output reserve is what moves the trigger back onto your ratio.',
        enableLabel: 'Enable',
        enableDesc: 'Turn it off to get DSH’s stock behaviour back.',
        enableOn: 'On',
        enableOff: 'Off',
        routesLabel: 'Routes',
        routesDesc:
          'Which routes this applies to: provider or provider/model, separated by commas or spaces. * means every route. For example: llama-cpp, openai, ollama/qwen3',
        ratioLabel: 'Trigger ratio',
        ratioDesc:
          'Compact once the context reaches this share of the window. 0.8 = 80%; DSH 0.4+’s own default is 0.9.',
        reserveLabel: 'Output reserve (tokens)',
        reserveDesc:
          'Room kept free for the model’s answer. DSH 0.4+ defaults to 32768 (0.3 and earlier: 65536); lowering it is what puts the trigger back on the ratio above. 16384–32768 is a good starting range.',
        reset: 'Restore default',
        resetTitle: 'Clear your override and fall back to the composition default',
        loading: 'Reading host settings…',
        noService: 'The settings service is unavailable (the compaction-policy namespace is not mounted).',
        unavailable:
          'The host does not expose the compaction-policy namespace, so there is nothing to edit.',
        readOnly: 'This connection is read-only, so changes are not written to the host.',
        footerStar: 'Enjoying the plugin? Star it on GitHub',
      },
      zh: {
        sectionLabel: '上下文压缩策略',
        intro1:
          '本插件不改 DSH 的任何配置文件。它在每次自动压缩检查之前拦一道，只有当上下文达到你在这里设定的阈值，才把这次检查交给 DSH 自己的压缩逻辑。',
        intro2:
          'DSH 0.4+ 的原生触发点是 min(窗口 × 触发比例, 窗口 − 输出预留)，默认 0.9 与 32768——0.3 及更早为固定值 65536。窗口不算大时预留项仍会成为真正的限制（按出厂默认，128k 窗口约 75% 就压缩），所以本插件用你自己的比例和余量重算同一公式，只有上下文达到该阈值才放行原生检查。把「预留输出余量」调小，触发点才会真正回到你设定的比例。',
        enableLabel: '启用',
        enableDesc: '关闭后完全按 DSH 原生策略压缩。',
        enableOn: '已启用',
        enableOff: '已关闭',
        routesLabel: '生效路由',
        routesDesc:
          '对哪些路由生效：provider 或 provider/model，逗号或空格分隔；* 表示所有路由。例如：llama-cpp、openai、ollama/qwen3',
        ratioLabel: '触发比例',
        ratioDesc: '上下文用到窗口的百分之多少时压缩。0.8 = 80%；DSH 0.4+ 原生默认为 0.9。',
        reserveLabel: '预留输出余量（token）',
        reserveDesc:
          '留给模型回答的余量。DSH 0.4+ 默认 32768（0.3 及更早为 65536）；调小它，触发点才会真正落在上面的比例上。建议从 16384–32768 起试。',
        reset: '恢复默认',
        resetTitle: '清除该字段的用户覆盖，回到组装层默认值',
        loading: '正在读取宿主配置…',
        noService: '设置服务不可用（compaction-policy 命名空间未挂载）。',
        unavailable: '宿主未提供 compaction-policy 命名空间，这里没有可编辑的内容。',
        readOnly: '当前连接只读，改动不会写入宿主。',
        footerStar: '喜欢这个插件？去 GitHub 点个 Star',
      },
    }

    var h = React.createElement

    // Palette: host --dsw-alias-* tokens first, then a light-dark() fallback
    // pair so both DSH themes degrade gracefully.
    var TOK = {
      bg: 'var(--dsw-alias-bg-base, light-dark(#fafafa, #0f0f0f))',
      surface: 'var(--dsw-alias-bg-layer-1, light-dark(#ffffff, #212123))',
      surface2: 'var(--dsw-alias-bg-layer-2, light-dark(#f5f5f5, #292929))',
      border: 'var(--dsw-alias-border-l1, light-dark(#e5e5e5, #3c3c3d))',
      borderStrong: 'var(--dsw-alias-border-l2, light-dark(#d4d4d4, #4a4a4c))',
      text: 'var(--dsw-alias-label-primary, light-dark(#292929, #f5f5f5))',
      muted: 'var(--dsw-alias-label-secondary, light-dark(#65676b, #a2a4a6))',
      accent: 'var(--dsw-alias-brand-primary, light-dark(#4176e6, #7aaaff))',
      font: 'var(--dsw-font-family, inherit)',
    }

    var rowStyle = { display: 'flex', flexDirection: 'column', gap: '4px', padding: '10px 0' }
    var labelStyle = { fontSize: '14px', fontWeight: 600, color: TOK.text }
    var hintStyle = { fontSize: '13px', color: TOK.muted, lineHeight: 1.5 }
    var controlHeight = '36px'
    var inputStyle = {
      height: controlHeight,
      boxSizing: 'border-box',
      padding: '0 12px',
      fontSize: '14px',
      borderRadius: '8px',
      border: '1px solid ' + TOK.borderStrong,
      background: TOK.bg,
      color: TOK.text,
      fontFamily: TOK.font,
    }
    var buttonStyle = Object.assign({}, inputStyle, {
      width: 'auto',
      flex: '0 0 auto',
      whiteSpace: 'nowrap',
      display: 'inline-flex',
      alignItems: 'center',
      cursor: 'pointer',
      fontWeight: 600,
    })

    /** One labelled field with a reset-to-default action. */
    function Field(props) {
      var draft = React.useState(String(props.value ?? ''))
      var text = draft[0]
      var setText = draft[1]
      React.useEffect(
        function () {
          setText(String(props.value ?? ''))
        },
        [props.value],
      )
      return h(
        'div',
        { style: rowStyle },
        h('div', { style: labelStyle }, props.label),
        props.description ? h('div', { style: hintStyle }, props.description) : null,
        h(
          'div',
          { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
          props.type === 'switch'
            ? (function () {
                var on = props.value === true
                // Solid status dot with a soft glow: green when on, red when off.
                var dot = h('span', {
                  'aria-hidden': true,
                  style: {
                    flex: '0 0 auto',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: on
                      ? 'var(--dsw-alias-state-success-primary, light-dark(#2f7d4f, #4ed17e))'
                      : 'var(--dsw-alias-state-error-primary, light-dark(#b4232d, #f87171))',
                    boxShadow: on
                      ? '0 0 6px 1px var(--dsw-alias-state-success-primary, light-dark(#2f7d4f, #4ed17e))'
                      : '0 0 6px 1px var(--dsw-alias-state-error-primary, light-dark(#b4232d, #f87171))',
                  },
                })
                return h(
                  'button',
                  {
                    type: 'button',
                    role: 'switch',
                    'aria-checked': on,
                    'aria-label': props.label,
                    disabled: props.disabled === true,
                    onClick: function () {
                      props.onCommit(!on)
                    },
                    style: Object.assign({}, buttonStyle, { minWidth: '72px', gap: '8px' }),
                  },
                  dot,
                  on ? props.onLabel : props.offLabel,
                )
              })()
            : h('input', {
                type: props.type === 'number' ? 'number' : 'text',
                value: text,
                step: props.type === 'number' ? 1 : undefined,
                disabled: props.disabled,
                'aria-label': props.label,
                style: Object.assign({}, inputStyle, props.type === 'number' ? { width: '140px', flex: '0 0 auto' } : { flex: '1 1 auto', minWidth: 0 }),
                onChange: function (event) {
                  setText(event.currentTarget.value)
                },
                onBlur: function () {
                  if (props.type === 'number') {
                    var parsed = Number(text)
                    if (!Number.isFinite(parsed) || parsed < 0) {
                      setText(String(props.value ?? ''))
                      return
                    }
                    props.onCommit(parsed)
                    return
                  }
                  props.onCommit(text)
                },
                onKeyDown: function (event) {
                  if (event.key === 'Enter') event.currentTarget.blur()
                },
              }),
          h(
            'button',
            {
              type: 'button',
              disabled: props.disabled || props.overridden !== true,
              title: props.resetTitle,
              onClick: function () {
                props.onReset()
              },
              style: Object.assign({}, buttonStyle, {
                opacity: props.overridden === true ? 1 : 0.45,
                cursor: props.overridden === true ? 'pointer' : 'default',
              }),
            },
            props.resetLabel,
          ),
        ),
      )
    }

    /** The GitHub mark, drawn to inherit the theme. */
    function GitHubIcon(props) {
      var size = Number(props && props.size) > 0 ? Number(props.size) : 14
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true },
        h('path', {
          d: 'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 2.87-.39c.97 0 1.95.13 2.87.39 2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.73.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.67.8.56A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z',
        }),
      )
    }

    /** The footer link row: GitHub mark plus the star-it copy. */
    function Footer(props) {
      return h(
        'div',
        {
          style: {
            borderTop: '1px solid ' + TOK.border,
            paddingTop: '10px',
            marginTop: 'auto',
            display: 'flex',
            justifyContent: 'flex-end',
          },
        },
        h(
          'a',
          {
            href: props.href,
            target: '_blank',
            rel: 'noreferrer',
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              fontFamily: TOK.font,
              color: TOK.muted,
              textDecoration: 'none',
            },
          },
          h(GitHubIcon, { size: 14 }),
          props.label,
        ),
      )
    }

    function Section(props) {
      var form = props && props.form
      var t = props && props.t ? props.t : function (key) { return key }

      // Re-render when the language changes; registration bumps the locale
      // revision and `t` reads the active locale at call time.
      var localeFace = props && props.localeFace
      var bump = React.useState(0)
      var setBump = bump[1]
      React.useEffect(
        function () {
          if (!localeFace || typeof localeFace.subscribe !== 'function') return undefined
          return localeFace.subscribe(function () {
            setBump(function (n) { return n + 1 })
          })
        },
        [localeFace],
      )

      var state = React.useState(function () {
        return form ? form.getSnapshot() : undefined
      })
      var snapshot = state[0]
      var setSnapshot = state[1]
      React.useEffect(
        function () {
          if (!form) return undefined
          setSnapshot(form.getSnapshot())
          return form.subscribe(function () {
            setSnapshot(form.getSnapshot())
          })
        },
        [form],
      )

      if (!form || !snapshot) return h('div', { style: hintStyle }, t('noService'))
      if (snapshot.status === 'loading') return h('div', { style: hintStyle }, t('loading'))
      if (snapshot.status === 'unavailable' || snapshot.value === undefined) {
        return h('div', { style: hintStyle }, t('unavailable'))
      }

      var value = snapshot.value
      var user = snapshot.user && typeof snapshot.user === 'object' ? snapshot.user : {}
      // `ConfigFormSnapshot.writable` ("Whether the Host document accepts writes")
      // is the only switch the snapshot carries: it has status, value, base,
      // user, revision and writable — no `mode` field, so gating on one would
      // make this panel permanently read-only.
      var writable = snapshot.writable === true
      var set = function (field, next) {
        if (!writable) return
        void form.set(field, next)
      }
      var unset = function (field) {
        if (!writable) return
        void form.unset(field)
      }
      var overridden = function (field) {
        return Object.prototype.hasOwnProperty.call(user, field)
      }
      var field = function (id, extra) {
        return Object.assign(
          {
            resetLabel: t('reset'),
            resetTitle: t('resetTitle'),
            disabled: !writable,
            overridden: overridden(id),
            onCommit: function (next) {
              set(id, next)
            },
            onReset: function () {
              unset(id)
            },
          },
          extra,
        )
      }

      return h(
        'div',
        {
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            boxSizing: 'border-box',
            height: '100%',
            minHeight: 0,
            background: TOK.bg,
            color: TOK.text,
            fontFamily: TOK.font,
            fontSize: '14px',
            lineHeight: 1.6,
            padding: '20px 24px',
            borderRadius: '12px',
          },
        },
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' } },
          h('div', { style: { fontSize: '20px', fontWeight: 700, color: TOK.text } }, t('sectionLabel')),
          h('div', { style: hintStyle }, t('intro1')),
          h('div', { style: hintStyle }, t('intro2')),
        ),
        h(
          'div',
          { style: { flex: '1 1 auto', minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' } },
          h(Field, field('enabled', {
            label: t('enableLabel'),
            description: t('enableDesc'),
            onLabel: t('enableOn'),
            offLabel: t('enableOff'),
            type: 'switch',
            value: value.enabled === true,
          })),
          h(Field, field('routes', {
            label: t('routesLabel'),
            description: t('routesDesc'),
            type: 'text',
            value: value.routes,
          })),
          h(Field, field('triggerRatio', {
            label: t('ratioLabel'),
            description: t('ratioDesc'),
            type: 'number',
            value: value.triggerRatio,
          })),
          h(Field, field('headroomTokens', {
            label: t('reserveLabel'),
            description: t('reserveDesc'),
            type: 'number',
            value: value.headroomTokens,
          })),
        ),
        writable ? null : h('div', { style: hintStyle }, t('readOnly')),
        h(Footer, { href: 'https://github.com/zyd232/dsh-compaction-policy', label: t('footerStar') }),
      )
    }

    function apply(ctx) {
      var locale = ctx.locale
      var t = locale && typeof locale.bind === 'function' ? locale.bind(NS) : function (key) { return key }

      // Register one locale at a time: the multi-locale form requires every
      // built-in locale to be present, while the single-locale form is the
      // documented path for namespaces outside DSH's merged table. A locale the
      // runtime does not know is skipped rather than fatal — English still shows.
      if (locale && typeof locale.register === 'function') {
        ctx.effect(
          function () {
            var disposers = []
            for (var id of ['en', 'zh']) {
              try {
                disposers.push(locale.register(NS, id, MESSAGES[id]))
              } catch (error) {
                // keep the remaining locales; the fallback chain covers the gap
              }
            }
            return function () {
              for (var dispose of disposers) {
                try {
                  dispose()
                } catch (error) {
                  // disposers are idempotent; ignore
                }
              }
            }
          },
          'compaction-policy: dictionaries',
        )
      }

      var forms = ctx.configForms
      if (!forms || typeof forms.get !== 'function') return
      var form = forms.get(NS)
      var register = function () {
        return ctx.slots.inject('settings.section', function () {
          return ctx.slots.register(
            {
              name: 'settings.section',
              id: NS,
              order: 55,
              label: function () {
                return t('sectionLabel')
              },
              locale: NS,
              inject: function () {
                return { form: form, t: t, localeFace: locale }
              },
            },
            Section,
          )
        })
      }
      // The Plugins page renders bundle-level entries on the bundle's Settings
      // tab (dsh-client-ui-plugin-manager's `plugins.bundle.settings` list
      // slot); Settings itself lists every `settings.section` entry. Both render
      // the same panel — the component claims only this bundle's subject.
      var PKG = 'dsh-compaction-policy'
      var registerBundleSettings = function () {
        return ctx.slots.inject('plugins.bundle.settings', function () {
          return ctx.slots.register(
            {
              name: 'plugins.bundle.settings',
              id: NS,
              locale: NS,
              inject: function () {
                return { form: form, t: t, localeFace: locale }
              },
            },
            function (props) {
              var subject = props && props.subject
              if (!subject || subject.kind !== 'bundle') return null
              var pkg = subject.pkg
              if (!pkg || pkg.name !== PKG) return null
              return h(Section, props)
            },
          )
        })
      }
      if (typeof forms.whileServed !== 'function') {
        ctx.effect(register, 'compaction-policy: settings section')
        ctx.effect(registerBundleSettings, 'compaction-policy: bundle settings')
        return
      }
      ctx.effect(
        function () {
          return forms.whileServed([NS], register)
        },
        'compaction-policy: settings section',
      )
      ctx.effect(registerBundleSettings, 'compaction-policy: bundle settings')
    }

    exports.apply = apply
    exports.inject = inject
    exports.MESSAGES = MESSAGES
    return module.exports
  },
})
