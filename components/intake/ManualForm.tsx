'use client'

import { useState } from 'react'
import type { MortgageData } from '@/types/mortgage'

interface ManualFormProps {
  onSubmit: (data: MortgageData) => void
  isLoading: boolean
}

export default function ManualForm({ onSubmit, isLoading }: ManualFormProps) {
  const [form, setForm] = useState({
    lender: '',
    borrower_name: '',
    current_rate_percent: '',
    rate_type: 'fixed' as 'fixed' | 'variable' | 'split',
    split_fixed_rate: '',
    split_variable_rate: '',
    split_fixed_pct: '',
    term_end_date: '',
    remaining_balance_cad: '',
    monthly_payment_cad: '',
    payment_frequency: 'monthly' as 'monthly' | 'biweekly' | 'accelerated_biweekly' | 'weekly',
    amortization_years_remaining: '',
    property_value_cad: '',
    mortgage_start_date: '',
    prepayment_annual_percent: '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const propertyValue = form.property_value_cad.replace(/,/g, '')

    let current_rate_percent: number
    let split_details: MortgageData['split_details']

    if (form.rate_type === 'split') {
      const fixedRate = parseFloat(form.split_fixed_rate)
      const variableRate = parseFloat(form.split_variable_rate)
      const fixedPct = parseFloat(form.split_fixed_pct)
      split_details = { fixed_rate_percent: fixedRate, variable_rate_percent: variableRate, fixed_portion_pct: fixedPct }
      current_rate_percent = fixedRate * (fixedPct / 100) + variableRate * (1 - fixedPct / 100)
    } else {
      current_rate_percent = parseFloat(form.current_rate_percent)
    }

    const data: MortgageData = {
      lender: form.lender,
      current_rate_percent,
      rate_type: form.rate_type,
      term_end_date: form.term_end_date,
      remaining_balance_cad: parseFloat(form.remaining_balance_cad.replace(/,/g, '')),
      monthly_payment_cad: parseFloat(form.monthly_payment_cad.replace(/,/g, '')),
      amortization_years_remaining: parseFloat(form.amortization_years_remaining),
      contract_flags: [],
      ...(split_details ? { split_details } : {}),
      ...(propertyValue ? { property_value_cad: parseFloat(propertyValue) } : {}),
      ...(form.mortgage_start_date ? { mortgage_start_date: form.mortgage_start_date } : {}),
      ...(form.borrower_name.trim() ? { borrower_name: form.borrower_name.trim() } : {}),
      payment_frequency: form.payment_frequency,
      ...(form.prepayment_annual_percent ? { prepayment_annual_percent: parseFloat(form.prepayment_annual_percent) } : {}),
    }
    onSubmit(data)
  }

  const inputClass =
    'w-full rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#349b5a] focus:outline-none focus:ring-1 focus:ring-[#349b5a]'
  const labelClass = 'block text-xs font-medium text-zinc-400 mb-1'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className={labelClass}>Lender</label>
          <input
            name="lender"
            className={inputClass}
            placeholder="e.g. TD Bank, RBC, Scotiabank"
            value={form.lender}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-span-2">
          <label className={labelClass}>
            Your Name{' '}
            <span className="text-zinc-400 font-normal">— optional</span>
          </label>
          <input
            name="borrower_name"
            className={inputClass}
            placeholder="e.g. Sarah Thornton"
            value={form.borrower_name}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className={labelClass}>Rate Type</label>
          <select
            name="rate_type"
            className={inputClass}
            value={form.rate_type}
            onChange={handleChange}
          >
            <option value="fixed">Fixed</option>
            <option value="variable">Variable</option>
            <option value="split">Split (Fixed + Variable)</option>
          </select>
        </div>

        {form.rate_type !== 'split' ? (
          <div>
            <label className={labelClass}>Current Rate (%)</label>
            <input
              name="current_rate_percent"
              type="number"
              step="0.01"
              min="0"
              max="20"
              className={inputClass}
              placeholder="e.g. 5.14"
              value={form.current_rate_percent}
              onChange={handleChange}
              required
            />
          </div>
        ) : (
          <div className="text-xs text-zinc-500 flex items-center">
            Blended rate calculated from portions below
          </div>
        )}

        {form.rate_type === 'split' && (
          <>
            <div>
              <label className={labelClass}>Fixed Rate (%)</label>
              <input
                name="split_fixed_rate"
                type="number"
                step="0.01"
                min="0"
                max="20"
                className={inputClass}
                placeholder="e.g. 5.79"
                value={form.split_fixed_rate}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Variable Rate (%)</label>
              <input
                name="split_variable_rate"
                type="number"
                step="0.01"
                min="0"
                max="20"
                className={inputClass}
                placeholder="e.g. 3.95"
                value={form.split_variable_rate}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-span-2">
              <label className={labelClass}>Fixed Portion (%)</label>
              <input
                name="split_fixed_pct"
                type="number"
                step="1"
                min="1"
                max="99"
                className={inputClass}
                placeholder="e.g. 60 (meaning 60% fixed, 40% variable)"
                value={form.split_fixed_pct}
                onChange={handleChange}
                required
              />
            </div>
          </>
        )}

        <div className="col-span-2">
          <label className={labelClass}>Term End Date</label>
          <input
            name="term_end_date"
            type="date"
            className={inputClass}
            value={form.term_end_date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-span-2">
          <label className={labelClass}>
            Mortgage Start Date{' '}
            <span className="text-zinc-400 font-normal">— optional</span>
          </label>
          <input
            name="mortgage_start_date"
            type="date"
            className={inputClass}
            value={form.mortgage_start_date}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className={labelClass}>Remaining Balance ($)</label>
          <input
            name="remaining_balance_cad"
            type="text"
            inputMode="numeric"
            className={inputClass}
            placeholder="e.g. 480,000"
            value={form.remaining_balance_cad}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label className={labelClass}>Monthly Payment ($)</label>
          <input
            name="monthly_payment_cad"
            type="text"
            inputMode="numeric"
            className={inputClass}
            placeholder="e.g. 2,890"
            value={form.monthly_payment_cad}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-span-2">
          <label className={labelClass}>Payment Frequency</label>
          <select
            name="payment_frequency"
            className={inputClass}
            value={form.payment_frequency}
            onChange={handleChange}
          >
            <option value="monthly">Monthly (12/yr)</option>
            <option value="biweekly">Bi-weekly (26/yr)</option>
            <option value="accelerated_biweekly">Accelerated Bi-weekly — pays off ~3 yrs faster</option>
            <option value="weekly">Weekly (52/yr)</option>
          </select>
        </div>

        <div className="col-span-2">
          <label className={labelClass}>Years Remaining on Amortization</label>
          <input
            name="amortization_years_remaining"
            type="number"
            step="0.5"
            min="0.5"
            max="30"
            className={inputClass}
            placeholder="e.g. 22 or 24.5"
            value={form.amortization_years_remaining}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-span-2">
          <label className={labelClass}>
            Estimated Property Value ($){' '}
            <span className="text-zinc-400 font-normal">— optional, enables equity calculation</span>
          </label>
          <input
            name="property_value_cad"
            type="text"
            inputMode="numeric"
            className={inputClass}
            placeholder="e.g. 750,000"
            value={form.property_value_cad}
            onChange={handleChange}
          />
        </div>

        <div className="col-span-2">
          <label className={labelClass}>
            Annual Prepayment Privilege (%){' '}
            <span className="text-zinc-400 font-normal">— optional, e.g. 15 = 15% lump sum annually</span>
          </label>
          <input
            name="prepayment_annual_percent"
            type="number"
            step="1"
            min="0"
            max="100"
            className={inputClass}
            placeholder="e.g. 15 or 20"
            value={form.prepayment_annual_percent}
            onChange={handleChange}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? 'Analysing your mortgage...' : 'Analyse My Mortgage'}
      </button>
    </form>
  )
}
