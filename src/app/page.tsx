import ProfileMain from "@/app/_features/profile/ProfileMain";
import {user} from "@/content";
import {buildHomeMetadata} from "@/app/_utilities/metadata";

export const metadata = buildHomeMetadata();

export default function Home() {
    return <ProfileMain profileMain={user}/>;
}
