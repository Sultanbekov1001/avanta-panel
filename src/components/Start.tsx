import { useState } from 'react';
import { asset, STABILIZERS, stabSpec } from '../data';
import { useApp } from '../state/store';
import { useT } from '../state/useT';
import type { PanelType } from '../types';
import { Icon, Tag } from './ui';

type Card = { key: 'home' | 'stab' | 'avr' | 'krm'; icon: string; soon?: boolean };
const CARDS: Card[] = [
  { key: 'home', icon: 'home' },
  { key: 'stab', icon: 'stab' },
  { key: 'avr', icon: 'avr', soon: true },
  { key: 'krm', icon: 'krm', soon: true },
];

export function Start() {
  const t = useT();
  const { newProject, setUi } = useApp();
  const hasProject = useApp(s => s.startClosable);
  const [step, setStep] = useState<'type' | 'stab'>('type');
  const [blank, setBlank] = useState(false);
  const [stab, setStab] = useState<{ deviceId: string; variantId: string } | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const go = (type: PanelType) => {
    if (type === 'stab' && step === 'type') { setStep('stab'); return; }
    newProject(type, { blank, stabilizer: type === 'stab' ? stab : null });
  };

  return (
    <div className="start">
      <div className="sbox">
        <div className="shead">
          <div>
            <div className="kick">{t('app')}</div>
            <h1>{step === 'type' ? t('start.title') : t('start.stabPick')}</h1>
            {step === 'type' && <p className="lead">{t('start.lead')}</p>}
          </div>
          {hasProject && step === 'type' && <button className="ibtn" onClick={() => setUi({ start: false })} title={t('start.close')}><Icon n="x" /></button>}
          {step === 'stab' && <button className="btn lt" onClick={() => setStep('type')}><Icon n="left" s={16} />{t('start.back')}</button>}
        </div>

        {step === 'type' ? (
          <>
            <div className="types">
              {CARDS.map(c => (
                <button key={c.key} className={'tcard' + (c.soon ? ' soon' : '')} disabled={c.soon} onClick={() => go(c.key as PanelType)}>
                  <span className="ticon"><Icon n={c.icon} s={30} w={1.7} /></span>
                  <span className="tname">{t('start.' + c.key)}</span>
                  {c.soon ? <Tag>{t('start.soon')}</Tag> : (
                    <span className="tmeta">
                      <span><b>{t('start.first')}:</b> {t(`start.${c.key}.first`)}</span>
                      <span><b>{t('start.adds')}:</b> {t(`start.${c.key}.adds`)}</span>
                    </span>
                  )}
                  {!c.soon && <span className="tgo">{t('start.choose')} <Icon n="arrow" s={16} w={2.2} /></span>}
                </button>
              ))}
            </div>
            <label className="chk">
              <input type="checkbox" checked={blank} onChange={e => setBlank(e.target.checked)} />
              <span>{t('start.blankOpt')}</span>
            </label>
            <div className="fnote">{t('start.templateNote')}</div>
            <button className="owner" onClick={() => { newProject('home', { blank }); useApp.getState().setUi({ mode: 'calc' }); }}>
              <Icon n="home" s={18} /> {t('start.owner')} <Icon n="arrow" s={16} w={2.2} />
            </button>
          </>
        ) : (
          <>
            <div className="chips">
              {['all', 'lator', 'rele', 'tiristor'].map(k => (
                <button key={k} className={'chip' + (filter === k ? ' on' : '')} onClick={() => setFilter(k)}>{t('stab.' + k)}</button>
              ))}
            </div>
            <div className="stabgrid">
              {STABILIZERS.filter(d => filter === 'all' || d.stabilizer?.type === filter).flatMap(d => d.variants.map(v => {
                const on = stab?.variantId === v.id;
                const img = asset(d.image.card);
                return (
                  <button key={v.id} className={'scard' + (on ? ' on' : '')} onClick={() => setStab({ deviceId: d.id, variantId: v.id })} title={v.nameRu}>
                    {img ? <img src={img} alt="" /> : <span className="noimg">{t('cat.noImage')}</span>}
                    <b>{v.label}{v.form === 'floor' ? ' · ' + t('stab.floor') : ''}</b>
                    <small>{t('stab.' + (d.stabilizer?.type || 'all'))} · {stabSpec(d)}</small>
                    <span className={'tag ' + (d.stabilizer?.verified ? 'ok' : 'warn')}>{d.stabilizer?.verified ? t('stab.passport') : t('stab.priceName')}</span>
                  </button>
                );
              }))}
            </div>
            <div className="sfoot">
              <span className="fnote">{t('stab.listNote')}</span>
              <button className="btn red lg" disabled={!stab} onClick={() => go('stab')}>{t('start.create')}<span className="ar"><Icon n="arrow" s={20} w={2.2} /></span></button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
