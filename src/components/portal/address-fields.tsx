'use client';

import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { africanCountries, districtsByCountry } from '@/data/locations';

type Prefix = 'collection' | 'delivery';

/**
 * A structured address block used inside the shipping request form. Each section
 * captures country (African countries only), a country-dependent district choice,
 * optional GPS coordinates and a free-text location description.
 */
export function AddressFields({ prefix, title }: { prefix: Prefix; title: string }) {
	const [country, setCountry] = useState('');
	const districtOptions = country ? districtsByCountry[country] : null;

	return (
		<fieldset className="address-fieldset">
			<legend>
				<MapPin size={16} />
				{title}
			</legend>
			<div className="form-grid">
				<label>
					Country
					<select
						name={`${prefix}_country`}
						required
						value={country}
						onChange={(e) => setCountry(e.target.value)}
					>
						<option value="">Select country</option>
						{africanCountries.map((c) => (
							<option key={c} value={c}>{c}</option>
						))}
					</select>
				</label>

				<label>
					District
					{districtOptions ? (
						<select name={`${prefix}_district`} required defaultValue="">
							<option value="">Select district</option>
							{districtOptions.map((d) => (
								<option key={d} value={d}>{d}</option>
							))}
						</select>
					) : (
						<input
							name={`${prefix}_district`}
							required
							maxLength={100}
							placeholder={country ? 'Enter district / city' : 'Select a country first'}
							disabled={!country}
						/>
					)}
				</label>

				<label className="full">
					Google Maps coordinates <span>optional</span>
					<input
						name={`${prefix}_gps`}
						maxLength={100}
						placeholder="e.g. -1.9577, 30.1126"
					/>
				</label>

				<label className="full">
					Location description
					<textarea
						name={`${prefix}_address`}
						rows={3}
						required
						maxLength={1000}
						placeholder="Street, building, landmark and directions to help identify the exact location"
					/>
				</label>
			</div>
		</fieldset>
	);
}
