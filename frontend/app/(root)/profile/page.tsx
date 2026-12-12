import { ROUTES } from '@/constants/routes'
import { redirect } from 'next/navigation'

const UserProfilePage = () => {
    return redirect(ROUTES.PROFILE.PERSONAL_DETAILS)
}

export default UserProfilePage