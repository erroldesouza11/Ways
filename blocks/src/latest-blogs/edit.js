import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InspectorControls
} from '@wordpress/block-editor';
import { 
    PanelBody, 
    TextControl, 
    RangeControl,
    ToggleControl,
    SelectControl,
    CheckboxControl
} from '@wordpress/components';
import LinkField from '../components/LinkField';
import { useSelect } from '@wordpress/data';
import { useState, useEffect } from '@wordpress/element';
import './editor.scss';

export default function Edit({ attributes, setAttributes }) {
    const {
        sectionTitle,
        postsToShow,
        showExcerpt,
        showDate,
        showAuthor,
        showFeaturedImage,
        ctaText,
        ctaUrl,
        orderBy,
        order,
        categories
    } = attributes;

    const [posts, setPosts] = useState([]);

    const blockProps = useBlockProps({
        className: 'latest-blogs-editor'
    });

    // Fetch posts for preview
    const { latestPosts, categoriesList } = useSelect((select) => {
        const { getEntityRecords } = select('core');
        
        return {
            latestPosts: getEntityRecords('postType', 'post', {
                per_page: postsToShow,
                orderby: orderBy,
                order: order,
                categories: categories.length > 0 ? categories : undefined,
                _embed: true
            }),
            categoriesList: getEntityRecords('taxonomy', 'category', {
                per_page: -1
            })
        };
    }, [postsToShow, orderBy, order, categories]);

    useEffect(() => {
        if (latestPosts) {
            setPosts(latestPosts);
        }
    }, [latestPosts]);

    const updateCategories = (categoryId, checked) => {
        const newCategories = checked 
            ? [...categories, categoryId]
            : categories.filter(id => id !== categoryId);
        setAttributes({ categories: newCategories });
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('nb-NO', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getExcerpt = (post) => {
        if (post.excerpt?.rendered) {
            const div = document.createElement('div');
            div.innerHTML = post.excerpt.rendered;
            return div.textContent || div.innerText || '';
        }
        return '';
    };

    const getFeaturedImage = (post) => {
        if (post._embedded?.['wp:featuredmedia']?.[0]) {
            return post._embedded['wp:featuredmedia'][0].source_url;
        }
        return null;
    };

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Blog Settings', 'agent-theme')} initialOpen={true}>
                    <TextControl
                        label={__('Section Title', 'agent-theme')}
                        value={sectionTitle}
                        onChange={(value) => setAttributes({ sectionTitle: value })}
                    />
                    <RangeControl
                        label={__('Number of posts', 'agent-theme')}
                        value={postsToShow}
                        onChange={(value) => setAttributes({ postsToShow: value })}
                        min={1}
                        max={12}
                    />
                    <SelectControl
                        label={__('Order by', 'agent-theme')}
                        value={orderBy}
                        options={[
                            { label: __('Date', 'agent-theme'), value: 'date' },
                            { label: __('Title', 'agent-theme'), value: 'title' },
                            { label: __('Menu order', 'agent-theme'), value: 'menu_order' }
                        ]}
                        onChange={(value) => setAttributes({ orderBy: value })}
                    />
                    <SelectControl
                        label={__('Order', 'agent-theme')}
                        value={order}
                        options={[
                            { label: __('Descending', 'agent-theme'), value: 'desc' },
                            { label: __('Ascending', 'agent-theme'), value: 'asc' }
                        ]}
                        onChange={(value) => setAttributes({ order: value })}
                    />
                </PanelBody>

                <PanelBody title={__('Display Settings', 'agent-theme')} initialOpen={true}>
                    <ToggleControl
                        label={__('Show featured image', 'agent-theme')}
                        checked={showFeaturedImage}
                        onChange={(value) => setAttributes({ showFeaturedImage: value })}
                    />
                    <ToggleControl
                        label={__('Show excerpt', 'agent-theme')}
                        checked={showExcerpt}
                        onChange={(value) => setAttributes({ showExcerpt: value })}
                    />
                    <ToggleControl
                        label={__('Show date', 'agent-theme')}
                        checked={showDate}
                        onChange={(value) => setAttributes({ showDate: value })}
                    />
                    <ToggleControl
                        label={__('Show author', 'agent-theme')}
                        checked={showAuthor}
                        onChange={(value) => setAttributes({ showAuthor: value })}
                    />
                </PanelBody>

                <PanelBody title={__('CTA Button', 'agent-theme')} initialOpen={true}>
                    <TextControl
                        label={__('CTA Text', 'agent-theme')}
                        value={ctaText}
                        onChange={(value) => setAttributes({ ctaText: value })}
                    />
                    <LinkField
                        label={__('CTA URL', 'agent-theme')}
                        value={ctaUrl}
                        onChange={(value) => setAttributes({ ctaUrl: value })}
                    />
                </PanelBody>

                {categoriesList && categoriesList.length > 0 && (
                    <PanelBody title={__('Categories', 'agent-theme')} initialOpen={false}>
                        <p>{__('Select categories to filter posts:', 'agent-theme')}</p>
                        {categoriesList.map((category) => (
                            <CheckboxControl
                                key={category.id}
                                label={category.name}
                                checked={categories.includes(category.id)}
                                onChange={(checked) => updateCategories(category.id, checked)}
                            />
                        ))}
                    </PanelBody>
                )}
            </InspectorControls>

            <div {...blockProps}>
                <section className="latest-blogs-preview bg-gray-50 p-8 rounded-lg">
                    <div className="max-w-6xl mx-auto">
                        {/* Header */}
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-4xl font-bold text-gray-900">
                                {sectionTitle}
                            </h2>
                            <button className="bg-gray-800 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700">
                                {ctaText}
                            </button>
                        </div>
                        
                        {/* Posts Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {posts.length > 0 ? posts.map((post) => (
                                <article key={post.id} className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow">
                                    {showFeaturedImage && getFeaturedImage(post) && (
                                        <div className="aspect-video bg-gray-200">
                                            <img 
                                                src={getFeaturedImage(post)} 
                                                alt={post.title?.rendered || ''}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    )}
                                    <div className="p-4">
                                        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                                            {post.title?.rendered || __('No title', 'agent-theme')}
                                        </h3>
                                        {showExcerpt && (
                                            <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                                                {getExcerpt(post) || __('No excerpt available', 'agent-theme')}
                                            </p>
                                        )}
                                        {showDate && (
                                            <p className="text-gray-500 text-xs">
                                                {formatDate(post.date)}
                                            </p>
                                        )}
                                    </div>
                                </article>
                            )) : (
                                <div className="col-span-full text-center py-8">
                                    <p className="text-gray-500">
                                        {__('No posts found. Create some posts to see them here.', 'agent-theme')}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}