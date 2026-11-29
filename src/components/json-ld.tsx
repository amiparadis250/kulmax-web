/** Schema.org objects, one `<script type="application/ld+json">` each. */
export function JsonLd({ data }: { data: object | object[] }) {
	return (
		<>
			{[data].flat().map((block, index) => (
				<script
					key={index}
					type="application/ld+json"
					// `<` is escaped so a value can never close the script tag.
					dangerouslySetInnerHTML={{ __html: JSON.stringify(block).replaceAll('<', '\\u003c') }}
				/>
			))}
		</>
	);
}
