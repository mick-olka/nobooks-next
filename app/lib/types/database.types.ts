export type Json =
	| string
	| number
	| boolean
	| null
	| { [key: string]: Json | undefined }
	| Json[];

export type Database = {
	public: {
		Tables: {
			wiki_pages: {
				Row: {
					id: string;
					title: string;
					content: string;
					url_name: string;
					created_at: string;
					updated_at: string;
					created_by: string;
					last_modified_by: string;
					type: string;
					editors: string[];
				};
				Insert: {
					id?: string;
					title: string;
					content: string;
					url_name: string;
					type: string;
					created_by?: string;
					last_modified_by?: string;
					created_at?: string;
					updated_at?: string;
					editors?: string[];
				};
				Update: {
					title?: string;
					content?: string;
					url_name?: string;
					type?: string;
					last_modified_by?: string;
					updated_at?: string;
					editors?: string[];
				};
				Relationships: [];
			};
			awards_voters: {
				Row: {
					discord_id: string;
					minecraft_name: string | null;
				};
				Insert: {
					discord_id: string;
					minecraft_name?: string | null;
				};
				Update: {
					minecraft_name?: string | null;
				};
				Relationships: [];
			};
			awards_votes: {
				Row: {
					discord_id: string;
					category_id: string;
					nominee_id: string;
					created_at: string;
					updated_at: string;
				};
				Insert: {
					discord_id: string;
					category_id: string;
					nominee_id: string;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					nominee_id?: string;
					updated_at?: string;
				};
				Relationships: [];
			};
			site_settings: {
				Row: {
					key: string;
					value: string;
					updated_at: string;
				};
				Insert: {
					key: string;
					value: string;
					updated_at?: string;
				};
				Update: {
					value?: string;
					updated_at?: string;
				};
				Relationships: [];
			};
		};
		Views: {
			awards_results: {
				Row: {
					category_id: string;
					nominee_id: string;
					votes: number;
				};
				Relationships: [];
			};
		};
		Functions: {
			get_user_role: {
				Args: Record<string, never>;
				Returns: string;
			};
		};
		Enums: Record<string, never>;
		CompositeTypes: Record<string, never>;
	};
};
